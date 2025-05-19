import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/home";
import FindCare from "@/pages/find-care";
import ProviderDetails from "@/pages/provider-details";
import ComparePrices from "@/pages/compare-prices";
import Resources from "@/pages/resources";
import Signup from "@/pages/signup";
import Login from "@/pages/login";
import UserProfile from "@/pages/user-profile";
import Booking from "@/pages/booking";
import BookingPayment from "@/pages/booking-payment";
import BookingFlow from "@/pages/booking-flow";
import NotFound from "@/pages/not-found";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/find-care" component={FindCare} />
          <Route path="/provider/:id" component={ProviderDetails} />
          <Route path="/compare-prices" component={ComparePrices} />
          <Route path="/resources" component={Resources} />
          <Route path="/signup" component={Signup} />
          <Route path="/login" component={Login} />
          <Route path="/profile" component={UserProfile} />
          <Route path="/booking/:providerId/:serviceId" component={Booking} />
          <Route path="/booking-payment" component={BookingPayment} />
          <Route path="/booking-flow" component={BookingFlow} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
