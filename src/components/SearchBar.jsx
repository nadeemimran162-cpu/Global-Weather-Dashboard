import React from 'react'

function SearchBar({ city, setCity, onSearch, loading }) {
  function handleSubmit(event) {
    event.preventDefault()

    if (loading || !city.trim()) {
      return
    }

    onSearch()
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        aria-label="City name"
        autoComplete="off"
        placeholder="Enter city name... (e.g. Lahore)"
        value={city}
        onChange={(event) => setCity(event.target.value)}
      />

      <button type="submit" disabled={loading}>
        {loading ? 'Searching...' : 'Search'}
      </button>
    </form>
  )
}

export default SearchBar