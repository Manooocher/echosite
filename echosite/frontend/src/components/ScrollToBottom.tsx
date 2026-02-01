import { useEffect, useRef, useState, ReactNode } from "react";

interface ScrollToBottomProps {
  children: ReactNode;
}

function ScrollToBottom({ children }: ScrollToBottomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToBottom = (smooth = true) => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  };

  useEffect(() => {
    scrollToBottom(false);
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="messages-container-wrapper">
      <div ref={containerRef} className="messages-container">
        {children}
      </div>
      {showScrollButton && (
        <button 
          className="scroll-to-bottom-btn"
          onClick={() => scrollToBottom(true)}
          title="Scroll to bottom"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M19 12l-7 7-7-7"></path>
          </svg>
        </button>
      )}
    </div>
  );
}

export default ScrollToBottom;