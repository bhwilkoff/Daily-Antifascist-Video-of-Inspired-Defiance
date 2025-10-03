
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import GeneratorButton from './components/GeneratorButton';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import TalkingPointList from './components/TalkingPointList';
import DownloadButton from './components/DownloadButton';
import CompletionMessage from './components/CompletionMessage';
import { generateSingleTalkingPoint, fetchArticles } from './services/geminiService';
import type { TalkingPoint } from './types';

const App: React.FC = () => {
    const [talkingPoints, setTalkingPoints] = useState<TalkingPoint[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [completionMessage, setCompletionMessage] = useState<string | null>(null);

    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setTalkingPoints([]);
        setCompletionMessage(null);
        let pointsGenerated = 0;

        try {
            setLoadingMessage('Fetching recent articles from diverse news feeds...');
            const articlesForGeneration = await fetchArticles();
            
            if (articlesForGeneration.length === 0) {
                throw new Error("No recent, relevant articles found to generate a briefing. Please try again later.");
            }
            
            setLoadingMessage(`Synthesizing talking points with the D.A.V.I.D. lens (found ${articlesForGeneration.length} articles)...`);
            
            for (const article of articlesForGeneration) {
                const point = await generateSingleTalkingPoint(article);
                if (point) {
                    pointsGenerated++;
                    setTalkingPoints(prevPoints => [...prevPoints, point]);
                }
            }

            if (pointsGenerated === 0) {
                 setError("Could not generate any talking points from the fetched articles. The news may be quiet today, or there could be an issue with the AI analysis. Please try again later.");
            } else {
                const initialCount = articlesForGeneration.length;
                if (pointsGenerated < initialCount && pointsGenerated < 20) {
                    setCompletionMessage(`Generation complete. Analyzed ${initialCount} articles and generated ${pointsGenerated} talking points. The remaining articles were filtered as irrelevant by the AI.`);
                } else if (pointsGenerated < 20) {
                    setCompletionMessage(`Generation complete. Found and analyzed all ${pointsGenerated} recent, relevant articles available from the news feeds.`);
                } else {
                    setCompletionMessage(`Generation complete. Successfully generated ${pointsGenerated} talking points.`);
                }
            }

        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unexpected error occurred.");
            }
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, []);

    return (
        <div className="min-h-screen container mx-auto px-4 py-8">
            <Header />
            <main>
                <GeneratorButton onClick={handleGenerate} isLoading={isLoading} />

                {isLoading && talkingPoints.length === 0 && <LoadingSpinner message={loadingMessage} />}

                {error && <ErrorMessage message={error} />}

                {talkingPoints.length > 0 && (
                    <>
                        <div className="max-w-4xl mx-auto px-4 text-center mb-6 flex flex-col sm:flex-row justify-center items-center gap-4">
                             <h2 className="text-3xl font-bold text-gray-300 m-0">Today's Briefing</h2>
                             <DownloadButton talkingPoints={talkingPoints} />
                        </div>
                        {completionMessage && <CompletionMessage message={completionMessage} />}
                        <TalkingPointList points={talkingPoints} />
                    </>
                )}
            </main>
             <footer className="text-center mt-12 text-gray-600 text-sm">
                <p>&copy; {new Date().getFullYear()} D.A.V.I.D. Project. The only lasting truth is Change.</p>
            </footer>
        </div>
    );
};

export default App;