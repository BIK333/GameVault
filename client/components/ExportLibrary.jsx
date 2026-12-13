import React, { useState } from 'react';

// Allow premium members to download their game library.
const ExportLibrary = ({ premium }) => {
    const [error, setError] = useState('');
    const [downloading, setDownloading] = useState(false);

    const downloadLibrary = async () => {
        setError('');
        setDownloading(true);

        try {
            const response = await fetch('/exportGames');

            if (!response.ok) {
                const data = await response.json();

                throw new Error(
                    data.error || 'Unable to export library.'
                );
            }

            const file = await response.blob();
            const url = URL.createObjectURL(file);

            const link = document.createElement('a');

            link.href = url;
            link.download = 'gamevault-library.csv';

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (err) {
            setError(err.message);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <section className="export-library">
            <h3>Export Your Collection</h3>

            <p>
                Download your game library as a CSV file.
            </p>

            {!premium && (
                <p className="premium-disclaimer">
                    Available exclusively to Premium members.
                </p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <button
                type="button"
                className="premium-button"
                disabled={!premium || downloading}
                onClick={downloadLibrary}
            >
                {downloading
                    ? 'Downloading...'
                    : 'Download Library (CSV)'}
            </button>
        </section>
    );
};

export default ExportLibrary;