import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, Loader2, FileDown } from "lucide-react";
import * as XLSX from 'xlsx';
import { useToast } from "@/components/ui/use-toast";

const ImportDialog = ({ open, onOpenChange, onImportSuccess }) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          if (jsonData.length === 0) {
            throw new Error('No data found in the Excel file');
          }

          onImportSuccess(jsonData);
          toast({
            title: "Import Successful",
            description: `Successfully imported ${jsonData.length} records.`,
          });
          onOpenChange(false);
        } catch (error) {
          console.error('Import error:', error);
          toast({
            title: "Import Failed",
            description: "Failed to process the Excel file. Please check the file format and try again.",
            variant: "destructive",
          });
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error('File reading error:', error);
      toast({
        title: "Import Failed",
        description: "Failed to read the file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        'First Name': 'John',
        'Last Name': 'Smith',
        'Other Names': 'Johnny',
        'Email': 'john.smith@example.com',
        'Phone': '+1234567890',
        'Matric Number': 'UG/2011/123456',
        'Gender': 'Male',
        'Faculty': 'Engineering',
        'Department': 'Computer Science',
        'Degree': 'Bachelor of Science',
        'Graduation Year': '2015',
        'Date of Birth': '1993-05-15',
        'Address': '123 Tech Street',
        'City': 'San Francisco',
        'State': 'California',
        'Country': 'United States',
        'Company': 'Tech Innovations Inc.',
        'Position': 'Senior Software Engineer'
      }
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(template);
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'alumni-import-template.xlsx');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Import Records</DialogTitle>
          <DialogDescription>
            Upload an Excel file (.xlsx) containing alumni records.
            Please ensure your file matches the required format.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-medium">Required Column Headers:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>• First Name</div>
              <div>• Last Name</div>
              <div>• Email</div>
              <div>• Phone</div>
              <div>• Matric Number</div>
              <div>• Gender</div>
              <div>• Faculty</div>
              <div>• Department</div>
              <div>• Degree</div>
              <div>• Graduation Year</div>
              <div>• Date of Birth</div>
              <div>• Address</div>
              <div>• City</div>
              <div>• State</div>
              <div>• Country</div>
              <div>• Company</div>
              <div>• Position</div>
              <div>• Other Names (Optional)</div>
            </div>
          </div>

          <Button
            onClick={downloadTemplate}
            variant="outline"
            className="w-full flex items-center justify-center gap-2"
          >
            <FileDown className="h-4 w-4" />
            Download Template
          </Button>

          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">Excel files only (.xlsx)</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept=".xlsx"
                onChange={handleFileUpload}
                disabled={isLoading}
              />
            </label>
          </div>
          {isLoading && (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing file...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;