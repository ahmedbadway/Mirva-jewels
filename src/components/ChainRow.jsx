/** One row hung on the side chain: [station in the rail | content]. Use inside a `.chain-scope`. */
export default function ChainRow({ station = null, children, className = "" }) {
  return (
    <div className={`chain-row ${className}`}>
      <div className="chain-rail">{station}</div>
      <div className="chain-content">{children}</div>
    </div>
  );
}
