import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Toaster } from "@/components/ui/sonner";
import Index from "./pages/index";
import Masuk from "./pages/masuk";
import Daftar from "./pages/daftar";
import Feed from "./pages/feed";
import Explore from "./pages/explore";
import Profil from "./pages/profil";
import Admin from "./pages/admin";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/masuk" component={Masuk} />
        <Route path="/daftar" component={Daftar} />
        <Route path="/feed" component={Feed} />
        <Route path="/explore" component={Explore} />
        <Route path="/profil/:username" component={Profil} />
        <Route path="/admin" component={Admin} />
      </Switch>
      <Toaster />
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
