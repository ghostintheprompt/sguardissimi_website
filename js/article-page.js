let currentImageIndex = 0;
    let galleryImages = [];

    // Collect all gallery images
    document.addEventListener('DOMContentLoaded', function() {
      const images = document.querySelectorAll('.gallery-image img, .gallery-wrapper img');
      galleryImages = Array.from(images);
      
      galleryImages.forEach((img, index) => {
        img.parentElement.addEventListener('click', function() {
          openLightbox(index);
        });
      });
    });

    function renderThumbnails() {
      const thumbnailsContainer = document.getElementById('lightbox-thumbnails');
      thumbnailsContainer.replaceChildren();
      galleryImages.forEach((img, index) => {
        const thumbnail = document.createElement('button');
        thumbnail.type = 'button';
        thumbnail.className = 'lightbox-thumbnail' + (index === currentImageIndex ? ' active' : '');
        thumbnail.setAttribute('aria-label', 'Apri immagine ' + (index + 1));
        const image = document.createElement('img');
        image.src = img.src;
        image.alt = img.alt;
        thumbnail.append(image);
        thumbnail.addEventListener('click', function() {
          jumpToImage(index);
        });
        thumbnailsContainer.append(thumbnail);
      });
      
      // Scroll active thumbnail into view
      setTimeout(() => {
        const activeThumbnail = thumbnailsContainer.querySelector('.lightbox-thumbnail.active');
        if (activeThumbnail) {
          activeThumbnail.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }, 100);
    }

    function jumpToImage(index) {
      currentImageIndex = index;
      updateLightboxImage();
      renderThumbnails();
    }

    function updateLightboxImage() {
      const lightboxImg = document.getElementById('lightbox-img');
      const counter = document.getElementById('lightbox-counter');
      const caption = document.getElementById('lightbox-caption');
      
      lightboxImg.style.opacity = '0';
      
      setTimeout(() => {
        lightboxImg.src = galleryImages[currentImageIndex].src;
        lightboxImg.alt = galleryImages[currentImageIndex].alt;
        counter.textContent = (currentImageIndex + 1) + ' / ' + galleryImages.length;
        caption.textContent = galleryImages[currentImageIndex].alt || '';
        lightboxImg.style.opacity = '1';
      }, 150);
    }

    function openLightbox(index) {
      currentImageIndex = index;
      const lightbox = document.getElementById('lightbox');
      const lightboxImg = document.getElementById('lightbox-img');
      const counter = document.getElementById('lightbox-counter');
      
      lightboxImg.src = galleryImages[currentImageIndex].src;
      lightboxImg.alt = galleryImages[currentImageIndex].alt;
      counter.textContent = (currentImageIndex + 1) + ' / ' + galleryImages.length;
      
      renderThumbnails();
      
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      const lightbox = document.getElementById('lightbox');
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }

    function changeImage(direction) {
      currentImageIndex += direction;
      
      if (currentImageIndex >= galleryImages.length) {
        currentImageIndex = 0;
      } else if (currentImageIndex < 0) {
        currentImageIndex = galleryImages.length - 1;
      }
      
      updateLightboxImage();
      renderThumbnails();
    }

    // Fullscreen toggle
    function toggleFullscreen() {
      const lightbox = document.getElementById('lightbox');
      
      if (!document.fullscreenElement) {
        lightbox.requestFullscreen().catch(err => {
          console.log('Fullscreen error:', err);
        });
      } else {
        document.exitFullscreen();
      }
    }

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
      const lightbox = document.getElementById('lightbox');
      if (!lightbox.classList.contains('active')) return;
      
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') changeImage(-1);
      if (e.key === 'ArrowRight') changeImage(1);
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    });

    // Close on background click
    document.getElementById('lightbox').addEventListener('click', function(e) {
      if (e.target === this) closeLightbox();
    });
    document.querySelector('.share-btn').addEventListener('click', copyLink);
    document.querySelector('.lightbox-fullscreen').addEventListener('click', toggleFullscreen);
    document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    document.querySelector('.lightbox-prev').addEventListener('click', function() {
      changeImage(-1);
    });
    document.querySelector('.lightbox-next').addEventListener('click', function() {
      changeImage(1);
    });

    // Advanced Lazy Loading with Intersection Observer
    (function initLazyLoading() {
      // Only use IntersectionObserver if browser supports it
      if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const img = entry.target;
              
              // Load the image immediately without opacity effects
              if (img.dataset.src) {
                img.src = img.dataset.src;
              }
              
              img.onload = function() {
                img.classList.add('loaded');
              };
              
              // Stop observing this image
              observer.unobserve(img);
            }
          });
        }, {
          rootMargin: '50px 0px', // Start loading 50px before image enters viewport
          threshold: 0.01
        });

        // Observe all images in galleries
        const lazyImages = document.querySelectorAll('.gallery-image img, .hero-image img');
        lazyImages.forEach(img => {
          // Images load eagerly, just ensure they're visible
          if (!img.hasAttribute('data-src') && img.hasAttribute('src')) {
            // Image already has src, make sure it's visible when loaded
            if (img.complete) {
              img.style.opacity = '1';
            } else {
              img.onload = function() {
                img.style.opacity = '1';
              };
            }
          } else if (img.hasAttribute('data-src')) {
            imageObserver.observe(img);
          }
        });
      }
    })();

    // Share functionality
    function copyLink() {
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => {
        const notification = document.getElementById('copyNotification');
        notification.classList.add('show');
        setTimeout(() => {
          notification.classList.remove('show');
        }, 2000);
      });
    }

    // Performance monitoring
    if (window.PerformanceObserver) {
      const perfObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            const lcp = entry.renderTime || entry.loadTime;
            console.log('LCP:', lcp, 'ms');
          }
        }
      });
      
      try {
        perfObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        // Browser doesn't support LCP monitoring
      }
    }

if (window.navigator && window.navigator.modelContext) {
      window.navigator.modelContext.provideContext({
        tools: [
          {
            name: "list_articles",
            description: "Returns a list of all fashion articles in the archive with their titles, slugs, and excerpts.",
            inputSchema: {
              type: "object",
              properties: {
                limit: { type: "number", description: "Maximum number of articles to return" },
                category: { type: "string", description: "Filter by category" }
              }
            },
            execute: async ({ limit, category }) => {
              const response = await fetch('/articles-metadata.json');
              let articles = await response.json();
              if (category) articles = articles.filter(a => a.categories.includes(category));
              if (limit) articles = articles.slice(0, limit);
              return { articles: articles.map(a => ({ title: a.title, slug: a.slug, excerpt: a.excerpt })) };
            }
          },
          {
            name: "get_article",
            description: "Returns the full content of a specific article by its slug.",
            inputSchema: {
              type: "object",
              properties: { slug: { type: "string", description: "The slug of the article to retrieve" } },
              required: ["slug"]
            },
            execute: async ({ slug }) => {
              const response = await fetch('/articles-metadata.json');
              const articles = await response.json();
              const article = articles.find(a => a.slug === slug);
              return article ? { article } : { error: "Article not found" };
            }
          }
        ]
      });
    }
