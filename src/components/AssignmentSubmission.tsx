import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, Calculator, MessageCircle } from 'lucide-react';

interface AssignmentFormData {
  courseTitle: string;
  assignmentType: 'essay' | 'technical' | 'canvas';
  pages: number;
  description: string;
  deadline: string;
  files: File[];
  referralCode?: string;
}

export default function AssignmentSubmission() {
  const { user } = useAuth();
  const [formData, setFormData] = useState<AssignmentFormData>({
    courseTitle: '',
    assignmentType: 'essay',
    pages: 1,
    description: '',
    deadline: '',
    files: [],
    referralCode: ''
  });
  const [price, setPrice] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const calculatePrice = (pages: number, type: string, hasReferralDiscount: boolean = false) => {
    if (type !== 'essay') return 0; // Contact for pricing
    
    let basePrice = pages * 7;
    
    // Apply page discounts
    if (pages > 10) {
      basePrice = pages * 6; // $1 discount per page
    } else if (pages > 5) {
      basePrice = pages * 6.5; // $0.5 discount per page
    }
    
    // Apply referral discount
    if (hasReferralDiscount) {
      basePrice = basePrice * 0.5; // 50% off
    }
    
    return basePrice;
  };

  const handleInputChange = (field: keyof AssignmentFormData, value: any) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    
    if (field === 'pages' || field === 'assignmentType' || field === 'referralCode') {
      const hasDiscount = Boolean(newFormData.referralCode?.trim()) || user?.referralDiscount > 0;
      const calculatedPrice = calculatePrice(newFormData.pages, newFormData.assignmentType, hasDiscount);
      setPrice(calculatedPrice);
    }
  };

  React.useEffect(() => {
    const hasDiscount = Boolean(formData.referralCode?.trim()) || user?.referralDiscount > 0;
    const calculatedPrice = calculatePrice(formData.pages, formData.assignmentType, hasDiscount);
    setPrice(calculatedPrice);
  }, [formData.pages, formData.assignmentType, formData.referralCode, user?.referralDiscount]);

  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      const fileArray = Array.from(files);
      const validFiles = fileArray.filter(file => {
        const validTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        return validTypes.includes(file.type);
      });
      
      setFormData(prev => ({ ...prev, files: [...prev.files, ...validFiles] }));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validation - files are now optional
    if (!formData.courseTitle || !formData.description || !formData.deadline) {
      alert('Please fill in all required fields');
      return;
    }
    setShowPayment(true);
  };

  const openWhatsApp = () => {
    const message = `Hi! I need help with my assignment:\nCourse: ${formData.courseTitle}\nType: ${formData.assignmentType}\nPages: ${formData.pages}\nDeadline: ${formData.deadline}\nDescription: ${formData.description}`;
    const whatsappUrl = `https://wa.me/16464441186?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Submit Assignment
            </CardTitle>
            <CardDescription>
              Fill out the details below to submit your assignment for completion
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="courseTitle">Course Title</Label>
                <Input
                  id="courseTitle"
                  value={formData.courseTitle}
                  onChange={(e) => handleInputChange('courseTitle', e.target.value)}
                  placeholder="e.g., Introduction to Psychology"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="assignmentType">Assignment Type</Label>
                <Select
                  value={formData.assignmentType}
                  onValueChange={(value) => handleInputChange('assignmentType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="essay">Essay Assignment ($7/page)</SelectItem>
                    <SelectItem value="technical">Technical Assignment (Contact for pricing)</SelectItem>
                    <SelectItem value="canvas">Canvas/School Website (Contact for pricing)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pages">Number of Pages</Label>
                <Input
                  id="pages"
                  type="number"
                  min="1"
                  value={formData.pages}
                  onChange={(e) => handleInputChange('pages', parseInt(e.target.value) || 1)}
                  required
                />
                {formData.assignmentType === 'essay' && (
                  <div className="text-sm space-y-1">
                    <p className="text-gray-600">
                      {formData.pages > 10 ? '$6/page (>10 pages discount)' : 
                       formData.pages > 5 ? '$6.5/page (>5 pages discount)' : 
                       '$7/page'}
                    </p>
                    {(Boolean(formData.referralCode?.trim()) || user?.referralDiscount > 0) && (
                      <p className="text-green-600 font-medium">50% referral discount will be applied!</p>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) => handleInputChange('deadline', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Assignment Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Provide detailed instructions for your assignment..."
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="referralCode">Referral Code (Optional)</Label>
                <Input
                  id="referralCode"
                  value={formData.referralCode}
                  onChange={(e) => handleInputChange('referralCode', e.target.value)}
                  placeholder="Enter referral code for 50% discount"
                />
                {Boolean(formData.referralCode?.trim()) && (
                  <p className="text-green-600 text-sm font-medium">✓ Referral discount applied!</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Upload Files (Optional)</Label>
                <p className="text-sm text-gray-600 mb-2">
                  You can skip file upload if you don't have documents to attach
                </p>
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                    dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-2">
                    Drag and drop files here, or click to select
                  </p>
                  <Input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                    id="fileUpload"
                  />
                  <Label htmlFor="fileUpload" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm">
                      Select Files (Optional)
                    </Button>
                  </Label>
                  <p className="text-xs text-gray-500 mt-2">
                    Supported: PDF, Word, Excel files
                  </p>
                </div>

                {formData.files.length > 0 && (
                  <div className="space-y-2">
                    <Label>Uploaded Files:</Label>
                    {formData.files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded">
                        <span className="text-sm">{file.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formData.assignmentType === 'essay' && (
                <Card className="bg-blue-50">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calculator className="h-4 w-4" />
                      <span className="font-medium">Price Calculation</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Base price ({formData.pages} pages × $7):</span>
                        <span>${(formData.pages * 7).toFixed(2)}</span>
                      </div>
                      {formData.pages > 5 && (
                        <div className="flex justify-between text-green-600">
                          <span>Page discount:</span>
                          <span>-${((formData.pages * 7) - (formData.pages > 10 ? formData.pages * 6 : formData.pages * 6.5)).toFixed(2)}</span>
                        </div>
                      )}
                      {(Boolean(formData.referralCode?.trim()) || user?.referralDiscount > 0) && (
                        <div className="flex justify-between text-green-600">
                          <span>Referral discount (50%):</span>
                          <span>-${(price * 0.5).toFixed(2)}</span>
                        </div>
                      )}
                      <div className="border-t pt-1 flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span>${price.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {formData.assignmentType !== 'essay' && (
                <Alert>
                  <MessageCircle className="h-4 w-4" />
                  <AlertDescription>
                    For {formData.assignmentType} assignments, please contact us via WhatsApp for pricing and discussion.
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex gap-4">
                <Button type="submit" className="flex-1">
                  {formData.assignmentType === 'essay' ? 'Proceed to Payment' : 'Submit Request'}
                </Button>
                <Button type="button" variant="outline" onClick={openWhatsApp}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  WhatsApp
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {showPayment && formData.assignmentType === 'essay' && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Payment Options</CardTitle>
              <CardDescription>Choose your preferred payment method</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-lg font-bold mb-4">
                Total Amount: ${price.toFixed(2)}
              </div>
              
              <div className="space-y-4">
                <Button 
                  className="w-full" 
                  onClick={() => {
                    const paypalUrl = `https://www.paypal.com/paypalme/hsnrobertp/${price.toFixed(2)}`;
                    window.open(paypalUrl, '_blank');
                  }}
                >
                  Pay with PayPal (hsnrobertp@gmail.com)
                </Button>
                
                <Button variant="outline" className="w-full" onClick={openWhatsApp}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact via WhatsApp for Payment Arrangement
                </Button>
              </div>
              
              <Alert>
                <AlertDescription>
                  After payment, your assignment will be processed and you'll receive the completed work for download and rating.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}