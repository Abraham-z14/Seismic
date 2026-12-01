
function FilterControls({ filters, onChange, onReset }) {
  return (
    <section className="filter-controls" aria-label="Earthquake filters">
      <label>
        Search by location
        <input
          type="search"
          placeholder="Search Alaska, Japan, California..."
          value={filters.search}
          onChange={event => onChange('search', event.target.value)}
        />
      </label>

      <label>
        Time period
        <select
          value={filters.period}
          onChange={event => onChange('period', event.target.value)}
        >
          <option value="hour">Past hour</option>
          <option value="day">Past 24 hours</option>
          <option value="week">Past week</option>
          <option value="month">Past month</option>
        </select>
      </label>

      <label>
        Minimum magnitude
        <select
          value={filters.magnitude}
          onChange={event => onChange('magnitude', event.target.value)}
        >
          <option value="all">All magnitudes</option>
          <option value="2">2.0+</option>
          <option value="4">4.0+</option>
          <option value="6">6.0+</option>
          <option value="7">7.0+</option>
        </select>
      </label>

      <label>
        Sort by
        <select
          value={filters.sort}
          onChange={event => onChange('sort', event.target.value)}
        >
          <option value="recent">Most recent</option>
          <option value="oldest">Oldest first</option>
          <option value="magnitude">Highest magnitude</option>
          <option value="depth">Greatest depth</option>
        </select>
      </label>

      <button type="button" onClick={onReset}>
        Reset filters
      </button>
    </section>
  )
}

export default FilterControls
