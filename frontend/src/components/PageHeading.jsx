import { Link } from 'react-router';
import { ChevronRightIcon } from './Icons.jsx';

// Judul halaman + breadcrumb opsional + aksi di kanan
export default function PageHeading({ crumbs, title, subtitle, meta, actions }) {
  return (
    <div className="page-heading">
      <div className="page-heading__text">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="breadcrumb">
            {crumbs.map((c, i) =>
              c.to ? (
                <span key={c.label} className="breadcrumb__item">
                  <Link to={c.to}>{c.label}</Link>
                  <ChevronRightIcon size={16} />
                </span>
              ) : (
                <span key={c.label} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
                  {c.label}
                </span>
              ),
            )}
          </nav>
        )}
        <h1>{title}</h1>
        {subtitle && <p className="page-heading__sub">{subtitle}</p>}
        {meta && <div className="page-heading__meta">{meta}</div>}
      </div>
      {actions && <div className="page-heading__actions">{actions}</div>}
    </div>
  );
}
