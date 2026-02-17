import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Upload, Link, Image as ImageIcon, X } from 'lucide-react';
import { useInvoiceStore } from '@/lib/store';

export function LogoUploader() {
  const { invoice, updateInvoice } = useInvoiceStore();
  const [isOpen, setIsOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      updateInvoice({ logoUrl: objectUrl });
      setIsOpen(false);
    }
  };

  const handleUrlSubmit = () => {
    if (urlInput) {
      updateInvoice({ logoUrl: urlInput });
      setIsOpen(false);
    }
  };

  const handleGDriveMock = () => {
    // Mock GDrive selection
    updateInvoice({ logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Google_Drive_logo.png' });
    setIsOpen(false);
  };

  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateInvoice({ logoUrl: undefined });
  };

  return (
    <div className="w-full">
      <Label className="mb-2 block">Company Logo</Label>
      
      {invoice.logoUrl ? (
        <div className="relative group w-full h-32 border-2 border-dashed border-border rounded-lg flex items-center justify-center overflow-hidden bg-muted/20">
          <img src={invoice.logoUrl} alt="Company Logo" className="max-h-full max-w-full object-contain" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
             <Button variant="secondary" size="sm" onClick={() => setIsOpen(true)}>
              Change
            </Button>
            <Button variant="destructive" size="sm" onClick={removeLogo}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <div className="w-full h-32 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors group">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:bg-primary/20 transition-colors">
                <Upload className="h-5 w-5 text-primary" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">Upload Logo</span>
              <span className="text-xs text-muted-foreground mt-1">JPG, PNG or GIF</span>
            </div>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Logo</DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="url">Link</TabsTrigger>
                <TabsTrigger value="drive">Drive</TabsTrigger>
              </TabsList>
              
              <TabsContent value="upload" className="space-y-4 py-4">
                <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 cursor-pointer hover:bg-muted/50" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Click to select file</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="url" className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="logo-url">Image URL</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="logo-url" 
                      placeholder="https://example.com/logo.png" 
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                    />
                    <Button onClick={handleUrlSubmit}>Add</Button>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="drive" className="space-y-4 py-4">
                 <div className="flex flex-col items-center justify-center p-4 space-y-4">
                   <p className="text-sm text-muted-foreground text-center">
                     Select a file from your Google Drive
                   </p>
                   <Button variant="outline" className="w-full gap-2" onClick={handleGDriveMock}>
                     <img src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg" className="w-5 h-5" alt="Drive" />
                     Select from Google Drive
                   </Button>
                 </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
