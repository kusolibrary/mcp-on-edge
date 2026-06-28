import Home from "@/pages/Home";
import { useEffect } from "react";
import { useTutorialStore } from "@/store/useTutorialStore";

export default function App() {
  const { finished, start } = useTutorialStore();

  useEffect(() => {
    // 首次访问自动启动新手教程
    if (!finished) {
      const t = setTimeout(() => start(), 600);
      return () => clearTimeout(t);
    }
  }, [finished, start]);

  return <Home />;
}
