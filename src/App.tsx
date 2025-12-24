import ProfilePage from './pages/ProfilePage';

function App() {
  const urlParams = new URLSearchParams(window.location.search);
  const userId = urlParams.get('userId') || undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      <ProfilePage userId={userId} />
    </div>
  );
}

export default App;
