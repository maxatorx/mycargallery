import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

export default function LazyImage({
  src,
  alt,
  rootMargin = "200px 0px",
  style,
  imgStyle,
  className,
  eager = false,
  fetchPriority,
  ...imgProps
}) {
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(eager);

  useEffect(() => {
    if (eager) {
      setShouldLoad(true);
      return;
    }

    const node = containerRef.current;

    if (!node) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [eager, rootMargin]);

  return (
    <div ref={containerRef} style={style} className={className}>
      {shouldLoad ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          {...(fetchPriority ? { fetchpriority: fetchPriority } : {})}
          style={{
            display: "block",
            width: "100%",
            height: style?.height ? "100%" : "auto",
            objectFit: style?.objectFit || "cover",
            objectPosition: style?.objectPosition || "center center",
            ...imgStyle,
          }}
          {...imgProps}
        />
      ) : null}
    </div>
  );
}

LazyImage.propTypes = {
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
  eager: PropTypes.bool,
  fetchPriority: PropTypes.oneOf(["high", "low", "auto"]),
  imgStyle: PropTypes.object,
  rootMargin: PropTypes.string,
  src: PropTypes.string.isRequired,
  style: PropTypes.object,
};
