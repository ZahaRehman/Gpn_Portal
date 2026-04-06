
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, ChevronRight, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { uploadUserDocument } from "@/utils/uploadHelpers";

interface DocumentUploadProps {
  email: string;
  onNext: () => void;
  onBack: () => void;
}

interface DocumentFile {
  url: string;
  path: string;
  expiresAt: string;
  name: string;
}

export const DocumentUpload = ({ email, onNext, onBack }: DocumentUploadProps) => {
  const [idDocument, setIdDocument] = useState<DocumentFile | null>(null);
  const [licenseDocument, setLicenseDocument] = useState<DocumentFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOverId, setDragOverId] = useState(false);
  const [dragOverLicense, setDragOverLicense] = useState(false);

  // MIME type validation
  const validateFile = (file: File): boolean => {
    const validMimeTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'application/pdf'
    ];
    
    if (!validMimeTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload JPG, JPEG, PNG, or PDF files only.");
      return false;
    }
    
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("File is too large. Maximum size is 5MB.");
      return false;
    }
    
    return true;
  };

  const handleFileUpload = async (file: File, documentType: 'id' | 'license') => {
    if (!validateFile(file)) {
      return;
    }

    setIsUploading(true);

    try {
      const result = await uploadUserDocument(file, documentType);
      
      const uploadedFile: DocumentFile = {
        url: result.signedUrl,
        path: result.path,
        expiresAt: result.expiresAt,
        name: file.name
      };

      if (documentType === 'id') {
        setIdDocument(uploadedFile);
        await updateDocumentUrls(uploadedFile, licenseDocument);
      } else {
        setLicenseDocument(uploadedFile);
        await updateDocumentUrls(idDocument, uploadedFile);
      }
      
      toast.success(`${documentType} document uploaded successfully.`);
    } catch (error) {
      console.error(`Error uploading ${documentType} document:`, error);
      toast.error(`Failed to upload ${documentType} document.`);
    } finally {
      setIsUploading(false);
    }
  };

  const updateDocumentUrls = async (idDoc: DocumentFile | null, licenseDoc: DocumentFile | null) => {
    const documentUrls = {
      id: idDoc ? {
        url: idDoc.url,
        path: idDoc.path,
        expiresAt: idDoc.expiresAt
      } : null,
      license: licenseDoc ? {
        url: licenseDoc.url,
        path: licenseDoc.path,
        expiresAt: licenseDoc.expiresAt
      } : null
    };

    const { error } = await supabase
      .from('agency_users')
      .update({ 
        document_urls: documentUrls,
        documents_submitted: !!(idDoc && licenseDoc)
      })
      .eq('email', email);
      
    if (error) {
      console.error("Document URL update error:", error);
      throw error;
    }
  };

  const handleIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0], 'id');
    }
  };

  const handleLicenseUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0], 'license');
    }
  };

  const removeDocument = async (documentType: 'id' | 'license') => {
    if (documentType === 'id') {
      setIdDocument(null);
      await updateDocumentUrls(null, licenseDocument);
    } else {
      setLicenseDocument(null);
      await updateDocumentUrls(idDocument, null);
    }
  };

  // Drag and drop handlers for ID documents
  const handleIdDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverId(true);
  };

  const handleIdDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverId(false);
  };

  const handleIdDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverId(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0], 'id');
    }
  };

  // Drag and drop handlers for License documents
  const handleLicenseDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverLicense(true);
  };

  const handleLicenseDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverLicense(false);
  };

  const handleLicenseDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverLicense(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0], 'license');
    }
  };

  return (
    <Card className="border-rea-snowgun-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-rea-snowgun-800">Document Upload</CardTitle>
        <CardDescription>
          Please upload verification documents for your agency. Both document types are required.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="idUpload" className="flex items-center">
              Responsible Person's Government ID* {idDocument && <Check className="ml-2 h-4 w-4 text-green-500" />}
            </Label>
            <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors
                ${dragOverId ? 'border-blue-500 bg-blue-50' : 
                  idDocument ? 'border-green-400 bg-green-50' : 'border-rea-snowgun-200'}`}
              onDragOver={handleIdDragOver}
              onDragLeave={handleIdDragLeave}
              onDrop={handleIdDrop}
              onClick={() => !isUploading && document.getElementById('idUpload')?.click()}
            >
              <div className="flex flex-col items-center justify-center cursor-pointer">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 16V7.85L8.4 10.45L7 9L12 4L17 9L15.6 10.45L13 7.85V16H11ZM6 20C5.45 20 4.979 19.804 4.587 19.412C4.195 19.02 3.99933 18.5493 4 18V15H6V18H18V15H20V18C20 18.55 19.804 19.021 19.412 19.413C19.02 19.805 18.5493 20.0007 18 20H6Z" fill={idDocument ? "#16A34A" : "#9CA3AF"}/>
                </svg>
                <p className="mt-2 text-sm font-medium text-rea-snowgun-700">
                  {idDocument ? `ID document uploaded: ${idDocument.name}` : "Drag & drop your ID document here, or click to browse"}
                </p>
                <p className="mt-1 text-xs text-rea-snowgun-500">
                  Accepted formats: JPG, JPEG, PNG, PDF (max 5MB)
                </p>
              </div>
            </div>
            <Input
              type="file"
              id="idUpload"
              accept=".jpg, .jpeg, .png, .pdf"
              className="hidden"
              onChange={handleIdUpload}
              disabled={isUploading}
            />
            
            {idDocument && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-rea-snowgun-700">Uploaded ID Document:</p>
                <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                  <span className="text-sm text-rea-snowgun-700 truncate">{idDocument.name}</span>
                  <button
                    onClick={() => removeDocument('id')}
                    className="text-red-500 hover:text-red-700"
                    disabled={isUploading}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <Label htmlFor="licenseUpload" className="flex items-center">
              Real Estate Agency License* {licenseDocument && <Check className="ml-2 h-4 w-4 text-green-500" />}
            </Label>
            <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors
                ${dragOverLicense ? 'border-blue-500 bg-blue-50' : 
                  licenseDocument ? 'border-green-400 bg-green-50' : 'border-rea-snowgun-200'}`}
              onDragOver={handleLicenseDragOver}
              onDragLeave={handleLicenseDragLeave}
              onDrop={handleLicenseDrop}
              onClick={() => !isUploading && document.getElementById('licenseUpload')?.click()}
            >
              <div className="flex flex-col items-center justify-center cursor-pointer">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 16V7.85L8.4 10.45L7 9L12 4L17 9L15.6 10.45L13 7.85V16H11ZM6 20C5.45 20 4.979 19.804 4.587 19.412C4.195 19.02 3.99933 18.5493 4 18V15H6V18H18V15H20V18C20 18.55 19.804 19.021 19.412 19.413C19.02 19.805 18.5493 20.0007 18 20H6Z" fill={licenseDocument ? "#16A34A" : "#9CA3AF"}/>
                </svg>
                <p className="mt-2 text-sm font-medium text-rea-snowgun-700">
                  {licenseDocument ? `License document uploaded: ${licenseDocument.name}` : "Drag & drop your license document here, or click to browse"}
                </p>
                <p className="mt-1 text-xs text-rea-snowgun-500">
                  Accepted formats: JPG, JPEG, PNG, PDF (max 5MB)
                </p>
              </div>
            </div>
            <Input
              type="file"
              id="licenseUpload"
              accept=".jpg, .jpeg, .png, .pdf"
              className="hidden"
              onChange={handleLicenseUpload}
              disabled={isUploading}
            />
            
            {licenseDocument && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-rea-snowgun-700">Uploaded License Document:</p>
                <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                  <span className="text-sm text-rea-snowgun-700 truncate">{licenseDocument.name}</span>
                  <button
                    onClick={() => removeDocument('license')}
                    className="text-red-500 hover:text-red-700"
                    disabled={isUploading}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between pt-4 border-t border-rea-snowgun-100">
        <Button 
          variant="outline" 
          onClick={onBack}
          className="border-rea-snowgun-200"
          disabled={isUploading}
        >
          Back
        </Button>
        <Button 
          onClick={onNext}
          className="bg-rea-red hover:bg-rea-red/90 text-white"
          disabled={!idDocument || !licenseDocument || isUploading}
        >
          {isUploading ? "Uploading..." : "Next Step"}
          {!isUploading && <ChevronRight className="ml-1 h-4 w-4" />}
        </Button>
      </CardFooter>
    </Card>
  );
};
