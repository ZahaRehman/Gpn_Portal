import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, File, Image, X, Move, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface MediaUploadProps {
  onImagesChange?: (images: File[]) => void;
  onDocumentsChange?: (documents: File[]) => void;
  initialImages?: string[] | File[];
  initialDocuments?: string[] | File[];
}

const MediaUpload = ({ 
  onImagesChange, 
  onDocumentsChange, 
  initialImages = [], 
  initialDocuments = [] 
}: MediaUploadProps) => {
  const [images, setImages] = useState<any[]>(initialImages);
  const [documents, setDocuments] = useState<any[]>(initialDocuments);
  const [dragOver, setDragOver] = useState(false);
  const [currentTab, setCurrentTab] = useState("photos");
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  const validateImageFile = (file: File): boolean => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!validTypes.includes(file.type)) {
      toast.error(`Invalid file type: ${file.name}. Please upload JPG, PNG, WEBP or GIF files.`);
      return false;
    }
    
    if (file.size > maxSize) {
      toast.error(`File too large: ${file.name}. Maximum size is 5MB.`);
      return false;
    }
    
    return true;
  };
  
  const validateDocumentFile = (file: File): boolean => {
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!validTypes.includes(file.type)) {
      toast.error(`Invalid file type: ${file.name}. Please upload PDF, DOC or DOCX files.`);
      return false;
    }
    
    if (file.size > maxSize) {
      toast.error(`File too large: ${file.name}. Maximum size is 10MB.`);
      return false;
    }
    
    return true;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImagesArray = Array.from(e.target.files);
      const validImages = newImagesArray.filter(validateImageFile);
      
      if (validImages.length > 0) {
        const updatedImages = [...images, ...validImages];
        setImages(updatedImages);
        
        if (onImagesChange) {
          onImagesChange(updatedImages as File[]);
        }
      }
    }
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newDocumentsArray = Array.from(e.target.files);
      const validDocuments = newDocumentsArray.filter(validateDocumentFile);
      
      if (validDocuments.length > 0) {
        const updatedDocuments = [...documents, ...validDocuments];
        setDocuments(updatedDocuments);
        
        if (onDocumentsChange) {
          onDocumentsChange(updatedDocuments as File[]);
        }
      }
    }
  };

  const handleImageDelete = (index: number) => {
    const updatedImages = [...images];
    updatedImages.splice(index, 1);
    setImages(updatedImages);
    
    if (onImagesChange) {
      onImagesChange(updatedImages as File[]);
    }
  };

  const handleDocumentDelete = (index: number) => {
    const updatedDocuments = [...documents];
    updatedDocuments.splice(index, 1);
    setDocuments(updatedDocuments);
    
    if (onDocumentsChange) {
      onDocumentsChange(updatedDocuments as File[]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length === 0) return;
    
    if (currentTab === "photos") {
      const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
      const validImages = imageFiles.filter(validateImageFile);
      
      if (validImages.length > 0) {
        const updatedImages = [...images, ...validImages];
        setImages(updatedImages);
        
        if (onImagesChange) {
          onImagesChange(updatedImages as File[]);
        }
      }
      
      if (imageFiles.length > validImages.length) {
        toast.error(`${imageFiles.length - validImages.length} files were rejected due to invalid type or size.`);
      }
      
      if (files.length > imageFiles.length) {
        toast.error(`${files.length - imageFiles.length} non-image files were rejected.`);
      }
    } else {
      const documentFiles = Array.from(files).filter(file => 
        file.type === 'application/pdf' || 
        file.type === 'application/msword' || 
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      
      const validDocuments = documentFiles.filter(validateDocumentFile);
      
      if (validDocuments.length > 0) {
        const updatedDocuments = [...documents, ...validDocuments];
        setDocuments(updatedDocuments);
        
        if (onDocumentsChange) {
          onDocumentsChange(updatedDocuments as File[]);
        }
      }
      
      if (documentFiles.length > validDocuments.length) {
        toast.error(`${documentFiles.length - validDocuments.length} files were rejected due to size limit.`);
      }
      
      if (files.length > documentFiles.length) {
        toast.error(`${files.length - documentFiles.length} non-document files were rejected.`);
      }
    }
  };

  const renderImagePreview = (image: File | string, index: number) => {
    const imageUrl = typeof image === 'string' ? image : URL.createObjectURL(image);
    const imageName = typeof image === 'string' ? `Image ${index + 1}` : image.name;
    
    return (
      <div key={index} className="relative group">
        <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50 aspect-video">
          <img 
            src={imageUrl} 
            alt={`Property image ${index + 1}`} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleImageDelete(index)}
                className="bg-white text-red-600 p-1 rounded-full hover:bg-red-50"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="bg-white text-gray-700 p-1 rounded-full hover:bg-gray-100"
              >
                <Move className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        <p className="mt-1 text-xs text-gray-600 truncate">{imageName}</p>
      </div>
    );
  };

  const renderDocumentPreview = (document: File | string, index: number) => {
    const documentName = typeof document === 'string' ? document : document.name;
    
    return (
      <div key={index} className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-md">
        <File className="h-5 w-5 text-blue-600 mr-3" />
        <span className="flex-1 text-sm truncate">{documentName}</span>
        <button
          type="button"
          onClick={() => handleDocumentDelete(index)}
          className="text-gray-400 hover:text-red-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Property Media</h3>
      <p className="text-sm text-gray-600">
        Upload high-quality photos and documents to showcase your property
      </p>

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <TabsList className="grid grid-cols-2 mb-4">
          <TabsTrigger value="photos" className="flex items-center gap-2">
            <Image className="h-4 w-4" />
            Photos & Videos
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <File className="h-4 w-4" />
            Floor Plans & Documents
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="photos" className="space-y-4">
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center ${
              dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
            <h4 className="text-gray-800 font-medium mb-1">Drag & drop your photos here</h4>
            <p className="text-sm text-gray-600 mb-4">
              Supports JPG, PNG, WEBP up to 5MB each
            </p>
            <Input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageUpload}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => imageInputRef.current?.click()}
              className="border-gray-300"
            >
              Select Files
            </Button>
          </div>
          
          {images.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-gray-800">Uploaded Photos ({images.length})</h4>
                <p className="text-xs text-gray-600">Drag to reorder • First image is main image</p>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {images.map((image, index) => renderImagePreview(image, index))}
              </div>
              
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Photo Quality Tips</p>
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li>Use landscape orientation for most photos</li>
                    <li>Ensure rooms are well-lit and decluttered</li>
                    <li>Include images of all main rooms and outdoor areas</li>
                    <li>First image should be the most attractive feature</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
          
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h4 className="font-medium text-gray-800 mb-3">Video URL (Optional)</h4>
            <Input
              type="url"
              placeholder="e.g., https://www.youtube.com/watch?v=..."
              className="border-gray-300"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter YouTube or Vimeo URL to showcase a property video
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="documents" className="space-y-4">
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center ${
              dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
            <h4 className="text-gray-800 font-medium mb-1">Drag & drop your documents here</h4>
            <p className="text-sm text-gray-600 mb-4">
              Supports PDF, DOC, DOCX up to 10MB each
            </p>
            <Input
              ref={documentInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              multiple
              className="hidden"
              onChange={handleDocumentUpload}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => documentInputRef.current?.click()}
              className="border-gray-300"
            >
              Select Files
            </Button>
          </div>
          
          {documents.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-800 mb-3">Uploaded Documents ({documents.length})</h4>
              <div className="space-y-2">
                {documents.map((doc, index) => renderDocumentPreview(doc, index))}
              </div>
            </div>
          )}
          
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium">Recommended Documents</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Floor plans (essential for buyer visualization)</li>
                <li>Energy performance certificate</li>
                <li>Planning permission documents (if applicable)</li>
                <li>Building inspections or reports</li>
                <li>Strata or body corporate information (for apartments)</li>
              </ul>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MediaUpload;
