import { useEffect, useState, type ReactNode } from "react";

const DESIGN_W = 1080;
const DESIGN_H = 1920;

// OBS/TikTok Bağlantı kaynağı her boyutta eklenebilir ve gerçek iç çözünürlüğü
// (genişlik/yükseklik) elle ayarlanmadıkça 1080x1920'den farklı/yanlış oranlı
// olabilir. Tasarım sabit 1080x1920 tuvalde yapılır ve pencereyi TAM KAPLAYACAK
// şekilde ölçeklenir (Math.max = "cover"): pencere oranı 9:16'dan farklıysa
// kenarlardan taşan kısım kırpılır (overflow:hidden) ama asla boş/siyah
// kenarlık (letterbox) kalmaz.
// NOT: transform:scale() elementin yerleşim (layout) boyutunu DEĞİŞTİRMEZ -
// bu yüzden merkezleme flexbox ile değil, mutlak konumlandırma + negatif
// margin (yarı genişlik/yükseklik) ile yapılır; scale merkez etrafında
// (varsayılan transform-origin) uygulanır ki her ölçekte ortalı kalsın.
export function ScaledCanvas({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    function recompute() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setScale(Math.max(vw / DESIGN_W, vh / DESIGN_H));
    }
    recompute();
    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, []);

  return (
    <div className="bg-arena-scene w-screen h-screen overflow-hidden relative">
      <div
        className="design-canvas absolute top-1/2 left-1/2"
        style={{
          marginLeft: -DESIGN_W / 2,
          marginTop: -DESIGN_H / 2,
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
