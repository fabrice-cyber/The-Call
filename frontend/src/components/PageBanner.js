// Full-width page title with a historical photo in the background.
// image: file name in /public/images/history (without extension)
// position: which part of the photo stays in view when it is cropped (CSS background-position)
// credit: optional small line saying what the photo shows
export default function PageBanner({ image, position = 'center', credit, children }) {
  return (
    <header
      className="page-banner"
      style={{ '--banner-image': `url(/images/history/${image}.webp)`, '--banner-position': position }}
    >
      <div className="container page-banner-inner">
        {children}
        {credit && <p className="banner-credit">{credit}</p>}
      </div>
    </header>
  );
}
