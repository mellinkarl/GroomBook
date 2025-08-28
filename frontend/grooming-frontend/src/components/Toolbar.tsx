import { Link } from "react-router-dom";

export default function Toolbar() {
  return (
    <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
      <div className="font-bold text-lg">GroomBook</div>
      <div className="space-x-6">
        <Link to="/" className="hover:text-gray-300">Home</Link>
        <Link to="/groomers" className="hover:text-gray-300">Groomers</Link>
        <Link to="/mypets" className="hover:text-gray-300">My Pets</Link>
        <Link to="/settings" className="hover:text-gray-300">Settings</Link>
      </div>
    </nav>
  );
}
