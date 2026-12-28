import React, { useLayoutEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

export function SiteHeader({
  profile,
  spaces,
  activeSpaceId,
  onSelectSpace,
  onOpenCommand,
}) {
  const navRef = useRef(null);
  const [sliderStyle, setSliderStyle] = useState({ left: 0, width: 0, opacity: 0 });

  useLayoutEffect(() => {
    const updateSlider = () => {
      const nav = navRef.current;
      if (!nav) return;
      const activeBtn = nav.querySelector('button.active');
      if (activeBtn) {
        setSliderStyle({
          left: activeBtn.offsetLeft,
          width: activeBtn.offsetWidth,
          opacity: 1,
        });
      }
    };
    updateSlider();
    window.addEventListener('resize', updateSlider);
    return () => window.removeEventListener('resize', updateSlider);
  }, [activeSpaceId, spaces]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="brand"
          href="#main-content"
          onClick={(e) => {
            e.preventDefault();
            onSelectSpace('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="brand-dot" aria-hidden="true">
            {profile.avatarChar || 'H'}
          </span>
          <span>{profile.brand || 'hưng.'}</span>
        </a>

        <nav className="top-nav" ref={navRef} aria-label="Điều hướng chính">
          <div
            className="nav-pill-slider"
            aria-hidden="true"
            style={{
              left: `${sliderStyle.left}px`,
              width: `${sliderStyle.width}px`,
              opacity: sliderStyle.opacity,
            }}
          />
          <button
            type="button"
            className={activeSpaceId === 'all' ? 'active' : ''}
            onClick={() => onSelectSpace('all')}
          >
            Tổng quan
          </button>
          {spaces.map((space) => (
            <button
              type="button"
              key={space.id}
              className={activeSpaceId === space.id ? 'active' : ''}
              onClick={() => onSelectSpace(space.id)}
            >
              {space.name}
            </button>
          ))}
        </nav>

        <div className="header-right">
          <button
            type="button"
            className="cmd-btn"
            aria-label="Tìm nhanh bài viết và dự án"
            onClick={onOpenCommand}
          >
            <Search aria-hidden="true" size={13} />
            <span>⌘K Tìm nhanh</span>
          </button>
        </div>
      </div>
    </header>
  );
}
