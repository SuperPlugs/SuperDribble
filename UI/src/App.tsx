import { Toaster } from "sonner";
import Index from "./pages/Index";

const App = () => (
  <>
    <Index />
    <Toaster theme="dark" position="top-center" richColors />
  </>
);

export default App;
