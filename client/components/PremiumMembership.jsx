const React = require('react');
const { useState } = React;

// Display and update the user's membership.
const PremiumMembership = ({ premium, onMembershipChange }) => {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Send the requested membership change to the server.
  const updateMembership = async () => {
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch('/togglePremium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          premium: !premium,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to update membership.');
      }

      onMembershipChange(data.premium);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="premium-membership">
      <h2>GameVault Premium</h2>

      <p className="membership-status">
        Current Plan: {premium ? 'Premium' : 'Free'}
      </p>

      <h3>$4.99 / month</h3>

      <p>Unlock advanced features for your game collection.</p>

      <ul>
        <li>Advanced collection statistics</li>
        <li>Highest-rated game tracking</li>
        <li>Average game rating</li>
        <li>Platform collection breakdown</li>
        <li>Export your game collection as a CSV file</li>
      </ul>

      <p className="premium-disclaimer">
        Demonstration only. No payments are collected.
      </p>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <button
        type="button"
        className="premium-button"
        onClick={updateMembership}
        disabled={loading}
      >
        {loading
          ? 'Updating...'
          : premium
            ? 'Switch to Free'
            : 'Activate Premium Demo'}
      </button>
    </section>
  );
};

export default PremiumMembership;