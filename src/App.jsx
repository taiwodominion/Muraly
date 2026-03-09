import React from 'react';
import { Route, Switch } from 'wouter';
import Landing from './pages/Landing';
import WhiteboardPage from './pages/WhiteboardPage';

function App() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      
      <Route path="/whiteboard/:id">
        {(params) => <WhiteboardPage roomId={params.id} />}
      </Route>

      <Route>
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h1>404 - Board Not Found</h1>
          <a href="/">Go Home</a>
        </div>
      </Route>
    </Switch>
  );
}

export default App;