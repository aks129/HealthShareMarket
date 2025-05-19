import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Activity,
  FileText,
  Shield,
  Database,
  Link,
  AlertCircle,
  Info,
  BarChart4,
  FileLock2,
  User,
  CheckCircle
} from "lucide-react";

interface MedicalHistoryFormProps {
  onComplete: (data: any) => void;
  onBack: () => void;
}

const MedicalHistoryForm = ({ onComplete, onBack }: MedicalHistoryFormProps) => {
  const [currentView, setCurrentView] = useState<'history' | 'ehr' | 'genomic'>('history');
  const [shareEHR, setShareEHR] = useState(false);
  const [shareGenomicData, setShareGenomicData] = useState(false);
  const [ehrSystem, setEhrSystem] = useState<string>("");
  const [genomicProvider, setGenomicProvider] = useState<string>("");
  const [conditions, setConditions] = useState<string[]>([]);
  const [medications, setMedications] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [connectedEHR, setConnectedEHR] = useState(false);
  const [connectedGenomic, setConnectedGenomic] = useState(false);
  
  const ehrProviders = [
    { id: "epic", name: "Epic MyChart" },
    { id: "cerner", name: "Cerner HealtheLife" },
    { id: "allscripts", name: "Allscripts FollowMyHealth" },
    { id: "meditech", name: "MEDITECH Patient Portal" },
    { id: "nextgen", name: "NextGen Patient Portal" }
  ];
  
  const genomicProviders = [
    { id: "23andme", name: "23andMe" },
    { id: "ancestry", name: "AncestryDNA" },
    { id: "myheritage", name: "MyHeritage DNA" },
    { id: "helix", name: "Helix" },
    { id: "nebula", name: "Nebula Genomics" }
  ];
  
  const commonConditions = [
    "Hypertension",
    "Type 2 Diabetes",
    "Asthma",
    "Migraine",
    "Anxiety",
    "Depression",
    "GERD",
    "Arthritis",
    "High Cholesterol",
    "Hypothyroidism"
  ];
  
  const commonMedications = [
    "Lisinopril",
    "Atorvastatin",
    "Levothyroxine",
    "Metformin",
    "Amlodipine",
    "Metoprolol",
    "Omeprazole",
    "Albuterol",
    "Gabapentin",
    "Losartan"
  ];
  
  const commonAllergies = [
    "Penicillin",
    "Sulfa Drugs",
    "NSAIDs",
    "Peanuts",
    "Shellfish",
    "Latex",
    "Eggs",
    "Dairy",
    "Pollen",
    "Pet Dander"
  ];
  
  const handleConditionToggle = (condition: string) => {
    setConditions(prev => 
      prev.includes(condition) 
        ? prev.filter(c => c !== condition)
        : [...prev, condition]
    );
  };
  
  const handleMedicationToggle = (medication: string) => {
    setMedications(prev => 
      prev.includes(medication) 
        ? prev.filter(m => m !== medication)
        : [...prev, medication]
    );
  };
  
  const handleAllergyToggle = (allergy: string) => {
    setAllergies(prev => 
      prev.includes(allergy) 
        ? prev.filter(a => a !== allergy)
        : [...prev, allergy]
    );
  };
  
  const handleConnectEHR = () => {
    // In a real app, this would initiate an OAuth flow with the EHR provider
    setConnectedEHR(true);
  };
  
  const handleConnectGenomic = () => {
    // In a real app, this would initiate an OAuth flow with the genomic data provider
    setConnectedGenomic(true);
  };
  
  const handleSubmit = () => {
    const formData = {
      medicalHistory: {
        conditions,
        medications,
        allergies
      },
      ehrIntegration: {
        connected: connectedEHR,
        provider: ehrSystem
      },
      genomicData: {
        connected: connectedGenomic,
        provider: genomicProvider
      }
    };
    
    onComplete(formData);
  };
  
  return (
    <Card className="w-full max-w-4xl mx-auto border border-neutral-200 shadow-md">
      <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardTitle className="text-xl flex items-center">
          <FileText className="mr-2 h-5 w-5 text-blue-600" />
          Health Information
        </CardTitle>
        <CardDescription>
          Share relevant health information to help your provider prepare for your visit
        </CardDescription>
      </CardHeader>
      
      <Tabs defaultValue="history" className="w-full" onValueChange={(v) => setCurrentView(v as any)}>
        <div className="px-6 pt-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span>Medical History</span>
            </TabsTrigger>
            <TabsTrigger value="ehr" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              <span>Connect EHR</span>
            </TabsTrigger>
            <TabsTrigger value="genomic" className="flex items-center gap-2">
              <BarChart4 className="h-4 w-4" />
              <span>Genomic Data</span>
            </TabsTrigger>
          </TabsList>
        </div>
        
        <CardContent className="pt-6">
          <TabsContent value="history" className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium">Medical Conditions</h3>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <Info className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-medium">Why we ask this</h4>
                      <p className="text-sm text-neutral-600">
                        Your provider needs to know your medical conditions to provide the best care and avoid potential complications.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {commonConditions.map((condition) => (
                  <div 
                    key={condition}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox 
                      id={`condition-${condition}`} 
                      checked={conditions.includes(condition)}
                      onCheckedChange={() => handleConditionToggle(condition)}
                    />
                    <Label htmlFor={`condition-${condition}`} className="text-sm">
                      {condition}
                    </Label>
                  </div>
                ))}
              </div>
              
              <div className="mt-3">
                <Label htmlFor="other-conditions">Other conditions</Label>
                <Textarea 
                  id="other-conditions" 
                  placeholder="Please list any other conditions not mentioned above"
                  className="mt-1"
                />
              </div>
            </div>
            
            <Separator />
            
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium">Current Medications</h3>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <Info className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-medium">Why we ask this</h4>
                      <p className="text-sm text-neutral-600">
                        Your provider needs to know what medications you're taking to avoid drug interactions and ensure proper treatment.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {commonMedications.map((medication) => (
                  <div 
                    key={medication}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox 
                      id={`medication-${medication}`} 
                      checked={medications.includes(medication)}
                      onCheckedChange={() => handleMedicationToggle(medication)}
                    />
                    <Label htmlFor={`medication-${medication}`} className="text-sm">
                      {medication}
                    </Label>
                  </div>
                ))}
              </div>
              
              <div className="mt-3">
                <Label htmlFor="other-medications">Other medications</Label>
                <Textarea 
                  id="other-medications" 
                  placeholder="Please list any other medications, supplements, or vitamins you take"
                  className="mt-1"
                />
              </div>
            </div>
            
            <Separator />
            
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium">Allergies</h3>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <Info className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="font-medium">Why we ask this</h4>
                      <p className="text-sm text-neutral-600">
                        Your provider needs to know your allergies to avoid prescribing treatments that could cause an allergic reaction.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {commonAllergies.map((allergy) => (
                  <div 
                    key={allergy}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox 
                      id={`allergy-${allergy}`} 
                      checked={allergies.includes(allergy)}
                      onCheckedChange={() => handleAllergyToggle(allergy)}
                    />
                    <Label htmlFor={`allergy-${allergy}`} className="text-sm">
                      {allergy}
                    </Label>
                  </div>
                ))}
              </div>
              
              <div className="mt-3">
                <Label htmlFor="other-allergies">Other allergies</Label>
                <Textarea 
                  id="other-allergies" 
                  placeholder="Please list any other allergies not mentioned above"
                  className="mt-1"
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="ehr" className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700">Connect Your Health Records</h4>
                  <p className="text-sm text-blue-600 mt-1">
                    Securely share your electronic health records (EHR) with your provider to ensure they have your complete medical history.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileLock2 className="h-5 w-5 text-neutral-500" />
                <Label htmlFor="share-ehr" className="text-base font-medium">Share EHR data with provider</Label>
              </div>
              <Switch 
                id="share-ehr" 
                checked={shareEHR}
                onCheckedChange={setShareEHR}
              />
            </div>
            
            {shareEHR && (
              <>
                <div className="pl-7 space-y-4">
                  <div>
                    <Label htmlFor="ehr-system" className="text-sm font-medium">Select your EHR system</Label>
                    <select 
                      id="ehr-system"
                      className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                      value={ehrSystem}
                      onChange={(e) => setEhrSystem(e.target.value)}
                    >
                      <option value="">Select your EHR provider</option>
                      {ehrProviders.map((provider) => (
                        <option key={provider.id} value={provider.id}>
                          {provider.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {ehrSystem && !connectedEHR && (
                    <Button 
                      onClick={handleConnectEHR}
                      className="w-full"
                    >
                      <Link className="h-4 w-4 mr-2" />
                      Connect to {ehrProviders.find(p => p.id === ehrSystem)?.name}
                    </Button>
                  )}
                  
                  {connectedEHR && (
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <div className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                        <div>
                          <h4 className="font-medium text-green-800">Connected Successfully</h4>
                          <p className="text-sm text-green-700 mt-1">
                            Your health records from {ehrProviders.find(p => p.id === ehrSystem)?.name} will be securely shared with your provider.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </TabsContent>
          
          <TabsContent value="genomic" className="space-y-6">
            <div className="bg-purple-50 p-4 rounded-lg mb-6">
              <div className="flex items-start gap-3">
                <BarChart4 className="h-5 w-5 text-purple-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-purple-700">Genomic Data Integration</h4>
                  <p className="text-sm text-purple-600 mt-1">
                    Share your genetic testing results to enable personalized treatment plans based on your unique genetic profile.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileLock2 className="h-5 w-5 text-neutral-500" />
                <Label htmlFor="share-genomic" className="text-base font-medium">Share genomic data with provider</Label>
              </div>
              <Switch 
                id="share-genomic" 
                checked={shareGenomicData}
                onCheckedChange={setShareGenomicData}
              />
            </div>
            
            {shareGenomicData && (
              <>
                <div className="pl-7 space-y-4">
                  <div>
                    <Label htmlFor="genomic-provider" className="text-sm font-medium">Select your genomic testing provider</Label>
                    <select 
                      id="genomic-provider"
                      className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                      value={genomicProvider}
                      onChange={(e) => setGenomicProvider(e.target.value)}
                    >
                      <option value="">Select your genomic data provider</option>
                      {genomicProviders.map((provider) => (
                        <option key={provider.id} value={provider.id}>
                          {provider.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {genomicProvider && !connectedGenomic && (
                    <Button 
                      onClick={handleConnectGenomic}
                      className="w-full"
                      variant="secondary"
                    >
                      <Link className="h-4 w-4 mr-2" />
                      Connect to {genomicProviders.find(p => p.id === genomicProvider)?.name}
                    </Button>
                  )}
                  
                  {connectedGenomic && (
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <div className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                        <div>
                          <h4 className="font-medium text-green-800">Connected Successfully</h4>
                          <p className="text-sm text-green-700 mt-1">
                            Your genomic data from {genomicProviders.find(p => p.id === genomicProvider)?.name} will be securely shared with your provider.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </TabsContent>
        </CardContent>
      </Tabs>
      
      <CardFooter className="flex justify-between border-t p-6 bg-neutral-50">
        <Button 
          onClick={onBack}
          variant="outline"
        >
          Back
        </Button>
        
        <Button 
          onClick={handleSubmit}
        >
          {currentView === 'genomic' ? 'Continue to Payment' : 'Continue'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MedicalHistoryForm;