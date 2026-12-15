// Full-width page title with a photo in the background.
// image: path inside /public/images, without the .webp extension (e.g. "photos/prayer")
// position: which part of the photo stays in view when it is cropped (CSS background-position)
// credit: optional small line saying what the photo shows
export default function PageBanner({ image, position = 'center', credit, children }) {
  return (
    <header
      className="page-banner"
      style={{ '--banner-image': `url(/images/${image}.webp)`, '--banner-position': position }}
    >
      <div className="container page-banner-inner">
        {children}
        {credit && <p className="banner-credit">{credit}</p>}
      </div>
    </header>
  );
}
