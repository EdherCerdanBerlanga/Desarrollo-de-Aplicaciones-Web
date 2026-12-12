export default function SearchBar({ value, onChange, placeholder = 'Buscar…', label = 'Buscar', children }) {
  return (
    <div className="row g-2 mb-4">
      <div className="col-12 col-md">
        <label htmlFor="search-input" className="visually-hidden">{label}</label>
        <input
          id="search-input"
          type="search"
          className="form-control"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {children}
    </div>
  );
}
