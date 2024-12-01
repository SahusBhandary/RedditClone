// ************** THIS IS YOUR APP'S ENTRY POINT. CHANGE THIS FILE AS NEEDED. **************
// ************** DEFINE YOUR REACT COMPONENTS in ./components directory **************
import './stylesheets/App.css';
import Phreddit from './components/phreddit.js'
import DisplayWelcomePage from './components/welcome-page.js';

function App() {
  return (
    <section className="phreddit">
      <DisplayWelcomePage />
      {/* <Phreddit /> */}
    </section>
  );
}

export default App;
