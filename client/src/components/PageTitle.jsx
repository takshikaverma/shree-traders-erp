export default function PageTitle({ title, description, action }) {
  return (
    <div className="page-title">
      <div><span className="eyebrow">SHREE TRADERS</span><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </div>
  );
}
