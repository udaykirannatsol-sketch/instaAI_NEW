import { useState } from "react";
import SearchBar from "../components/searchbar";

const items = [
  { name: "Mountains", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600" },
  { name: "Travel", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600" },
  { name: "Nature", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=600" },
  { name: "City", image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=600" },
];

function Explore() {
  const [search, setSearch] = useState("");

  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-shell explore-page">
      <header className="page-heading">
        <div><span className="home-eyebrow">DISCOVER</span><h1>Explore</h1><p>Find inspiration from around the community.</p></div>
      </header>
      <SearchBar value={search} onChange={setSearch} />

      <div className="explore-grid">
        {filtered.map((item) => (
          <div className="explore-card" key={item.name}>
            <img src={item.image} alt={item.name} />
            <div className="explore-card-label"><h3>{item.name}</h3><span>Explore posts</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Explore;
