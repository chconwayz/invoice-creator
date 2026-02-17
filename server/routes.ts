import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, requireAuth, hashPassword } from "./auth";
import { insertUserSchema, insertInvoiceSchema } from "@shared/schema";
import passport from "passport";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  app.post("/api/auth/register", async (req, res, next) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      const existing = await storage.getUserByEmail(parsed.data.email);
      if (existing) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const hashedPassword = await hashPassword(parsed.data.password);
      const user = await storage.createUser({
        email: parsed.data.email,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.json({ id: user.id, email: user.email });
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Invalid credentials" });
      req.login(user, (err) => {
        if (err) return next(err);
        res.json({ id: user.id, email: user.email });
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = req.user as any;
    res.json({ id: user.id, email: user.email });
  });

  app.post("/api/invoices", async (req, res, next) => {
    try {
      const userId = req.isAuthenticated() ? (req.user as any).id : null;
      const data = { ...req.body, userId };
      const parsed = insertInvoiceSchema.safeParse(data);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid invoice data", errors: parsed.error.errors });
      }
      const invoice = await storage.createInvoice(parsed.data);
      res.json(invoice);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/invoices", requireAuth, async (req, res, next) => {
    try {
      const user = req.user as any;
      const invoices = await storage.getInvoicesByUser(user.id);
      res.json(invoices);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/invoices/:id", async (req, res, next) => {
    try {
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });
      res.json(invoice);
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/invoices/:id", requireAuth, async (req, res, next) => {
    try {
      const invoice = await storage.updateInvoice(req.params.id, req.body);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });
      res.json(invoice);
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/invoices/:id", requireAuth, async (req, res, next) => {
    try {
      await storage.deleteInvoice(req.params.id);
      res.json({ message: "Deleted" });
    } catch (err) {
      next(err);
    }
  });

  return httpServer;
}
