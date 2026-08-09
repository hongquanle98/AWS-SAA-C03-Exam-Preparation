import { useEffect, useRef, useState } from "react";

export default function Timer({ totalSeconds, onExpire }) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const expiredRef = useRef(false);
  // Keep the latest onExpire in a ref (updated on every render, not via an
  // effect) so the interval below can be created exactly once and never
  // needs to be torn down/recreated when the parent re-renders with a new
  // inline callback (e.g. `onExpire={finish}` where `finish` is redefined
  // on every render). Recreating the interval mid-tick would drop the
  // sub-second progress already made, causing real time to drift off the
  // countdown over a long session.
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!expiredRef.current) {
            expiredRef.current = true;
            onExpireRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const isLow = remaining > 0 && remaining <= 300;
  return (
    <div className={`timer${isLow ? " timer-low" : ""}`}>
      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
    </div>
  );
}
