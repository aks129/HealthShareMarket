import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, CreditCard, Wallet, Building, Shield } from "lucide-react";

interface InsuranceInformationFormProps {
  onComplete: (data: any) => void;
  onBack: () => void;
}

const InsuranceInformationForm = ({ onComplete, onBack }: InsuranceInformationFormProps) => {
  const [insuranceType, setInsuranceType] = useState<string>("private");
  const [insuranceProvider, setInsuranceProvider] = useState<string>("");
  const [memberId, setMemberId] = useState<string>("");
  const [groupNumber, setGroupNumber] = useState<string>("");
  const [primaryInsured, setPrimaryInsured] = useState<string>("self");
  const [relationship, setRelationship] = useState<string>("spouse");
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [dateOfBirth, setDateOfBirth] = useState<string>("");
  const [verifiedCoverage, setVerifiedCoverage] = useState<boolean>(false);
  const [hasCopay, setHasCopay] = useState<boolean>(true);
  
  const insuranceProviders = {
    private: [
      { id: "bluecross", name: "Blue Cross Blue Shield" },
      { id: "aetna", name: "Aetna" },
      { id: "cigna", name: "Cigna" },
      { id: "united", name: "UnitedHealthcare" },
      { id: "humana", name: "Humana" },
      { id: "kaiser", name: "Kaiser Permanente" }
    ],
    medicare: [
      { id: "medicare_a", name: "Medicare Part A" },
      { id: "medicare_b", name: "Medicare Part B" },
      { id: "medicare_advantage", name: "Medicare Advantage" },
      { id: "medicare_supplement", name: "Medicare Supplement" }
    ],
    medicaid: [
      { id: "medicaid_standard", name: "Medicaid Standard" },
      { id: "medicaid_expansion", name: "Medicaid Expansion" },
      { id: "chip", name: "Children's Health Insurance Program (CHIP)" }
    ]
  };
  
  const handleVerifyCoverage = () => {
    // In a real app, this would check coverage with the insurance provider
    if (insuranceProvider && memberId) {
      setVerifiedCoverage(true);
    }
  };
  
  const handleSubmit = () => {
    const formData = {
      insuranceType,
      insuranceProvider,
      memberId,
      groupNumber,
      primaryInsured,
      relationship: primaryInsured === "self" ? null : relationship,
      primaryInsuredDetails: primaryInsured === "self" ? null : {
        firstName,
        lastName,
        dateOfBirth
      },
      verified: verifiedCoverage,
      hasCopay
    };
    
    onComplete(formData);
  };
  
  return (
    <Card className="w-full max-w-4xl mx-auto border border-neutral-200 shadow-md">
      <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardTitle className="text-xl flex items-center">
          <CreditCard className="mr-2 h-5 w-5 text-blue-600" />
          Insurance Information
        </CardTitle>
        <CardDescription>
          Provide your insurance details to verify coverage and determine your benefits
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-3">Insurance Type</h3>
          <RadioGroup 
            value={insuranceType} 
            onValueChange={setInsuranceType}
            className="space-y-3"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="private" id="private" />
              <Label htmlFor="private" className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-blue-500" />
                <span>Private Health Insurance</span>
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="medicare" id="medicare" />
              <Label htmlFor="medicare" className="flex items-center gap-2">
                <Building className="h-4 w-4 text-blue-500" />
                <span>Medicare</span>
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="medicaid" id="medicaid" />
              <Label htmlFor="medicaid" className="flex items-center gap-2">
                <Building className="h-4 w-4 text-blue-500" />
                <span>Medicaid</span>
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="selfpay" id="selfpay" />
              <Label htmlFor="selfpay" className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-blue-500" />
                <span>Self-Pay (No Insurance)</span>
              </Label>
            </div>
          </RadioGroup>
        </div>
        
        {insuranceType !== "selfpay" && (
          <>
            <Separator />
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Insurance Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="insurance-provider">Insurance Provider</Label>
                  <select 
                    id="insurance-provider"
                    className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                    value={insuranceProvider}
                    onChange={(e) => setInsuranceProvider(e.target.value)}
                  >
                    <option value="">Select your insurance provider</option>
                    {insuranceProviders[insuranceType as keyof typeof insuranceProviders]?.map((provider) => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="member-id">Member ID / Policy Number</Label>
                  <Input 
                    id="member-id" 
                    placeholder="Enter your member ID"
                    value={memberId}
                    onChange={(e) => setMemberId(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="group-number">Group Number (if applicable)</Label>
                  <Input 
                    id="group-number" 
                    placeholder="Enter your group number"
                    value={groupNumber}
                    onChange={(e) => setGroupNumber(e.target.value)}
                  />
                </div>
                
                <div>
                  <div className="mb-2">
                    <Label>Are you the primary insurance holder?</Label>
                  </div>
                  <RadioGroup 
                    value={primaryInsured} 
                    onValueChange={setPrimaryInsured}
                    className="flex space-x-4 pt-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="self" id="self" />
                      <Label htmlFor="self">Yes, I am</Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="other" id="other" />
                      <Label htmlFor="other">No, someone else is</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
              
              {primaryInsured === "other" && (
                <div className="pl-4 border-l-2 border-neutral-200 space-y-4 py-2">
                  <h4 className="font-medium">Primary Insurance Holder Information</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="relation">Relationship to You</Label>
                      <select 
                        id="relation"
                        className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                        value={relationship}
                        onChange={(e) => setRelationship(e.target.value)}
                      >
                        <option value="spouse">Spouse</option>
                        <option value="parent">Parent</option>
                        <option value="child">Child</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="first-name">First Name</Label>
                      <Input 
                        id="first-name" 
                        placeholder="Enter first name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="last-name">Last Name</Label>
                      <Input 
                        id="last-name" 
                        placeholder="Enter last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input 
                      id="dob" 
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                    />
                  </div>
                </div>
              )}
              
              <div className="flex justify-end">
                <Button 
                  onClick={handleVerifyCoverage}
                  variant="outline"
                  className="flex items-center"
                  disabled={!insuranceProvider || !memberId}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Verify Coverage
                </Button>
              </div>
              
              {verifiedCoverage && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-green-800">Coverage Verified</h4>
                      <p className="text-sm text-green-700 mt-1">
                        We've verified your insurance coverage for this service.
                      </p>
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Provider:</span>
                          <span className="font-medium">In-network</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Service Coverage:</span>
                          <span className="font-medium">80%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Estimated Copay:</span>
                          <span className="font-medium">$20.00</span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center">
                        <Label htmlFor="has-copay" className="flex items-center mr-3">
                          <span className="text-sm text-green-800">Apply copay to this visit</span>
                        </Label>
                        <Switch 
                          id="has-copay" 
                          checked={hasCopay}
                          onCheckedChange={setHasCopay}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between border-t p-6 bg-neutral-50">
        <Button 
          onClick={onBack}
          variant="outline"
        >
          Back
        </Button>
        
        <Button 
          onClick={handleSubmit}
          disabled={insuranceType !== "selfpay" && !verifiedCoverage && (insuranceProvider !== "" || memberId !== "")}
        >
          Continue
        </Button>
      </CardFooter>
    </Card>
  );
};

export default InsuranceInformationForm;