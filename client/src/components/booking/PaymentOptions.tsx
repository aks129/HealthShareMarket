import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CreditCard, Building, Wallet, Calendar, HelpCircle, DollarSign, Shield, Receipt, ChevronsUpDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PaymentOptionsProps {
  serviceName: string;
  providerName: string;
  originalPrice: number;
  insuranceDiscount?: number;
  insuranceCoverage?: number;
  copay?: number;
  onSubmit: (paymentMethod: string) => void;
}

const PaymentOptions = ({
  serviceName,
  providerName,
  originalPrice,
  insuranceDiscount = 0,
  insuranceCoverage = 0,
  copay = 0,
  onSubmit
}: PaymentOptionsProps) => {
  const [paymentMethod, setPaymentMethod] = useState("creditCard");
  const [selectedInsurance, setSelectedInsurance] = useState("private");
  const [showFullBreakdown, setShowFullBreakdown] = useState(false);
  const [hasCoupon, setHasCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  
  // Calculate final prices
  const discountedPrice = originalPrice - insuranceDiscount;
  const patientResponsibility = discountedPrice - insuranceCoverage;
  const finalPrice = patientResponsibility - couponDiscount;
  
  const handleCouponApply = () => {
    if (couponCode.toLowerCase() === "health10") {
      setCouponDiscount(Math.round(finalPrice * 0.1));
    } else if (couponCode.toLowerCase() === "new25") {
      setCouponDiscount(Math.round(finalPrice * 0.25));
    } else {
      setCouponDiscount(0);
    }
  };
  
  const handleSubmit = () => {
    onSubmit(paymentMethod);
  };

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-md">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
        <CardTitle className="text-xl">Payment Options</CardTitle>
        <CardDescription>
          Choose how you'd like to pay for {serviceName} with {providerName}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Cost Breakdown</h3>
          
          <div className="bg-neutral-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center">
                <span className="font-medium">Provider Fee</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 ml-1 text-neutral-400" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-64 text-xs">The standard fee charged by the provider for this service.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <span>${originalPrice.toFixed(2)}</span>
            </div>
            
            {insuranceDiscount > 0 && (
              <div className="flex justify-between items-center text-sm text-emerald-600 mb-2">
                <div className="flex items-center">
                  <span>Network Discount</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 ml-1 text-neutral-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-64 text-xs">Discount negotiated between your insurance and the provider.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <span>-${insuranceDiscount.toFixed(2)}</span>
              </div>
            )}
            
            <Separator className="my-3" />
            
            <div className="flex justify-between items-center mb-3">
              <span className="font-medium">Discounted Price</span>
              <span>${discountedPrice.toFixed(2)}</span>
            </div>
            
            {selectedInsurance !== "selfPay" && (
              <>
                <div className="flex justify-between items-center text-sm text-emerald-600 mb-2">
                  <div className="flex items-center">
                    <span>Insurance Coverage</span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 ml-1 text-neutral-400" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="w-64 text-xs">Amount paid by your insurance provider.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <span>-${insuranceCoverage.toFixed(2)}</span>
                </div>
                
                {copay > 0 && (
                  <div className="flex justify-between items-center text-sm mb-2">
                    <span>Copay</span>
                    <span>${copay.toFixed(2)}</span>
                  </div>
                )}
              </>
            )}
            
            {couponDiscount > 0 && (
              <div className="flex justify-between items-center text-sm text-emerald-600 mb-2">
                <span>HealthShare Coupon</span>
                <span>-${couponDiscount.toFixed(2)}</span>
              </div>
            )}
            
            <Separator className="my-3" />
            
            <div className="flex justify-between items-center font-bold">
              <span>Your Payment</span>
              <span>${finalPrice.toFixed(2)}</span>
            </div>
            
            {showFullBreakdown && (
              <div className="mt-4 pt-4 border-t border-neutral-200">
                <h4 className="text-sm font-medium mb-2">Detailed Breakdown</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Provider Receives</span>
                    <span>${discountedPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insurance Pays</span>
                    <span>${insuranceCoverage.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>You Pay</span>
                    <span>${finalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
            
            <button 
              className="flex items-center text-sm text-blue-600 mt-3 hover:text-blue-800"
              onClick={() => setShowFullBreakdown(!showFullBreakdown)}
            >
              <ChevronsUpDown className="h-4 w-4 mr-1" />
              {showFullBreakdown ? "Hide" : "Show"} detailed breakdown
            </button>
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Insurance Information</h3>
          
          <RadioGroup
            defaultValue={selectedInsurance}
            onValueChange={setSelectedInsurance}
            className="space-y-3"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="private" id="private" />
              <Label htmlFor="private" className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-500" />
                <span>Private Insurance</span>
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
              <RadioGroupItem value="selfPay" id="selfPay" />
              <Label htmlFor="selfPay" className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-blue-500" />
                <span>Self-Pay (No Insurance)</span>
              </Label>
            </div>
          </RadioGroup>
          
          {selectedInsurance !== "selfPay" && (
            <div className="mt-3 space-y-3 pl-6">
              <div className="grid gap-2">
                <Label htmlFor="insurance-provider">Insurance Provider</Label>
                <Select defaultValue="bluecross">
                  <SelectTrigger>
                    <SelectValue placeholder="Select insurance provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bluecross">Blue Cross Blue Shield</SelectItem>
                    <SelectItem value="aetna">Aetna</SelectItem>
                    <SelectItem value="cigna">Cigna</SelectItem>
                    <SelectItem value="united">UnitedHealthcare</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="member-id">Member ID</Label>
                <Input id="member-id" placeholder="Enter your member ID" />
              </div>
            </div>
          )}
        </div>
        
        <Tabs defaultValue="creditCard" onValueChange={setPaymentMethod} className="w-full">
          <h3 className="text-lg font-medium mb-3">Payment Method</h3>
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="creditCard" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              <span>Credit Card</span>
            </TabsTrigger>
            <TabsTrigger value="bankAccount" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              <span>Bank Account</span>
            </TabsTrigger>
            <TabsTrigger value="wallet" className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              <span>Digital Wallet</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="creditCard" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cardName">Name on Card</Label>
                <Input id="cardName" placeholder="John Smith" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input id="expiry" placeholder="MM/YY" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cvc">CVC</Label>
                <Input id="cvc" placeholder="123" />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="bankAccount" className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="routingNumber">Routing Number</Label>
              <Input id="routingNumber" placeholder="123456789" />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input id="accountNumber" placeholder="987654321" />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="accountName">Account Holder Name</Label>
              <Input id="accountName" placeholder="John Smith" />
            </div>
          </TabsContent>
          
          <TabsContent value="wallet" className="space-y-4">
            <div className="flex justify-center space-x-6 py-4">
              <button className="flex flex-col items-center p-4 hover:bg-neutral-50 rounded-lg transition-colors">
                <img src="https://cdn-icons-png.flaticon.com/512/174/174861.png" className="w-12 h-12 mb-2" alt="PayPal" />
                <span className="text-sm">PayPal</span>
              </button>
              
              <button className="flex flex-col items-center p-4 hover:bg-neutral-50 rounded-lg transition-colors">
                <img src="https://cdn-icons-png.flaticon.com/512/5968/5968732.png" className="w-12 h-12 mb-2" alt="Apple Pay" />
                <span className="text-sm">Apple Pay</span>
              </button>
              
              <button className="flex flex-col items-center p-4 hover:bg-neutral-50 rounded-lg transition-colors">
                <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" className="w-12 h-12 mb-2" alt="Google Pay" />
                <span className="text-sm">Google Pay</span>
              </button>
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-3">
            <input 
              type="checkbox" 
              id="hasCoupon" 
              checked={hasCoupon}
              onChange={(e) => setHasCoupon(e.target.checked)}
              className="h-4 w-4"
            />
            <Label htmlFor="hasCoupon">
              I have a HealthShare coupon code
            </Label>
          </div>
          
          {hasCoupon && (
            <div className="flex space-x-2 mb-4">
              <Input 
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter coupon code"
                className="flex-1"
              />
              <Button onClick={handleCouponApply} variant="outline">
                Apply
              </Button>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="bg-neutral-50 border-t px-6 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-center w-full gap-4">
          <div className="text-sm text-neutral-500">
            <div className="flex items-center mb-1">
              <Receipt className="w-4 h-4 mr-1" />
              <span>You'll only be charged when you confirm your booking</span>
            </div>
            <div className="flex items-center">
              <Shield className="w-4 h-4 mr-1" />
              <span>Secure payment processing</span>
            </div>
          </div>
          
          <Button 
            onClick={handleSubmit} 
            className="w-full sm:w-auto"
            size="lg"
          >
            <DollarSign className="w-4 h-4 mr-2" />
            Complete Payment
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default PaymentOptions;