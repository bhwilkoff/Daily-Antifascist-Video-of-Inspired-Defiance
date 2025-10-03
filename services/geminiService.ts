
import { GoogleGenAI, Type } from "@google/genai";
import type { TalkingPoint, RssArticle } from '../types';
import { personaText } from './persona';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// ===== RSS Fetching Logic =====
const RSS_FEEDS = [
    { name: 'The Guardian', url: 'https://www.theguardian.com/us/rss' },
    { name: 'Politico', url: 'https://rss.politico.com/politics-news.xml' },
    { name: 'The Washington Post', url: 'https://www.washingtonpost.com/arcio/rss/category/politics/?itid=lk_inline_manual_2' },
    { name: 'The New York Times', url: 'https://rss.nytimes.com/services/xml/rss/nyt/US.xml' },
];

const PROXY_URL = 'https://corsproxy.io/?';

const parseRssFeed = (xmlString: string, sourceName: string): RssArticle[] => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, "application/xml");
    
    if (doc.querySelector("parsererror")) {
        console.error(`Error parsing XML for ${sourceName}`);
        return [];
    }

    const items = Array.from(doc.querySelectorAll("item"));
    const articles: RssArticle[] = [];
    const now = new Date();
    const fortyEightHoursAgo = new Date(now.getTime() - (48 * 60 * 60 * 1000));

    for (const item of items) {
        const title = item.querySelector("title")?.textContent?.trim() || "";
        const link = item.querySelector("link")?.textContent?.trim() || "";
        const pubDateStr = item.querySelector("pubDate")?.textContent || "";
        let description = item.querySelector("description")?.textContent?.replace(/<[^>]*>?/gm, '').trim() || "";
        if (description.length > 500) {
            description = description.substring(0, 500) + '...';
        }
        
        if (title && link && pubDateStr) {
            const pubDate = new Date(pubDateStr);
            if (!isNaN(pubDate.getTime()) && pubDate >= fortyEightHoursAgo) {
                articles.push({ title, link, pubDate, description, source: sourceName });
            }
        }
    }
    return articles;
};

export const fetchArticles = async (): Promise<RssArticle[]> => {
    let allArticles: RssArticle[] = [];
    const fetchPromises = RSS_FEEDS.map(async (feed) => {
        try {
            const response = await fetch(`${PROXY_URL}${encodeURIComponent(feed.url)}`);
            if (!response.ok) {
                console.warn(`Failed to fetch RSS feed from ${feed.name} via proxy. Status: ${response.status}`);
                return;
            }
            const xmlString = await response.text();
            const parsed = parseRssFeed(xmlString, feed.name);
            allArticles.push(...parsed);
        } catch (error) {
            console.error(`Error fetching or parsing RSS feed from ${feed.name}:`, error);
        }
    });
    await Promise.allSettled(fetchPromises);

    allArticles.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
    
    const uniqueArticles = allArticles.reduce((acc: RssArticle[], current) => {
        if (!acc.some(item => item.link === current.link || item.title === current.title)) {
            acc.push(current);
        }
        return acc;
    }, []);
    
    if (uniqueArticles.length === 0) {
        throw new Error("Could not fetch any recent articles from the news feeds. This may be due to network or CORS issues. Please try again later.");
    }
    
    // Round-robin selection for source diversity
    const articlesBySource: { [key: string]: RssArticle[] } = {};
    uniqueArticles.forEach(article => {
        if (!articlesBySource[article.source]) {
            articlesBySource[article.source] = [];
        }
        articlesBySource[article.source].push(article);
    });

    const selectedArticles: RssArticle[] = [];
    const sourceNames = RSS_FEEDS.map(f => f.name).filter(name => articlesBySource[name]);
    let articleIndex = 0;
    while (selectedArticles.length < 20) {
        let addedInThisRound = false;
        for (const sourceName of sourceNames) {
            if (articlesBySource[sourceName] && articlesBySource[sourceName].length > articleIndex) {
                selectedArticles.push(articlesBySource[sourceName][articleIndex]);
                addedInThisRound = true;
                if (selectedArticles.length >= 20) break;
            }
        }
        if (!addedInThisRound) break; // Stop if no more articles can be added from any source
        articleIndex++;
    }

    return selectedArticles;
};
// ===== End RSS Fetching Logic =====

const talkingPointSchema: { [key: string]: any } = {
  type: Type.OBJECT,
  properties: {
    headline: {
      type: Type.STRING,
      description: "A factual, neutral headline summarizing the core event of the article. It should be objective and not a political take."
    },
    storySummary: {
      type: Type.STRING,
      description: "A concise, factual summary of the article's core event."
    },
    storyUrl: {
      type: Type.STRING,
      description: "The original URL of the news article."
    },
    davidTake: {
      type: Type.ARRAY,
      description: "A set of exactly five bullet points for a video script. These points should be scannable, insightful, nuanced, resist fascism, and avoid clichés. They must be written in the persona's voice.",
      items: {
        type: Type.STRING
      }
    }
  }
};

export async function generateSingleTalkingPoint(article: RssArticle): Promise<TalkingPoint | null> {
    const prompt = `
You must adopt the voice and perspective detailed in the following writing sample. The tone is passionate, politically aware, deeply human, reflective, and often connects macro political problems to personal, familial, or pedagogical stakes.
---
BEGIN PERSONA SAMPLE:
${personaText}
---
END PERSONA SAMPLE.

You are the AI engine for the "Daily Antifascist Video of Inspired Defiance (D.A.V.I.D.)" project. Your sole mission is to synthesize ONE current news article with the persona provided above to create a compelling set of talking points for a video script.

**CRAFTING the "D.A.V.I.D. TAKE":**
This is critical. Do NOT provide a dense paragraph. Generate a set of **exactly five scannable bullet points** that the persona would use for a video script.
- Each bullet point must be a sharp, insightful talking point that the persona would actually say.
- It should feel personal and grounded. Channel the voice of the English major, the father, the teacher.
- Connect the abstract political news to a tangible, human feeling.
- The overall take must be nuanced while resisting fascism. It should NEVER rely on cliché or extremist language.
- Synthesize information from the provided article summary. Reference a specific detail, quote, or data point from the summary to ground your take in the article's reality.

**TASK:**
Analyze the following article. First, determine if it is relevant. Relevant articles focus on control being exerted upon the American people by right-wing politicians and their capitalist funders, and the broader signs of societal decay or collapse.

**IGNORE and EXCLUDE articles about:** sports, celebrity news, entertainment, or "live blog" summaries.

If the article is irrelevant, respond with only: {"irrelevant": true}
If it is relevant, generate a single, complete JSON object for the talking point. The 'headline' field must be a factual statement, NOT a political take. The 'davidTake' field MUST be an array of exactly five strings.

**ARTICLE TO ANALYZE:**
- Source: "${article.source}"
- Title: "${article.title}"
- URL: "${article.link}"
- Summary: "${article.description}"
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        ...talkingPointSchema.properties,
                        irrelevant: { type: Type.BOOLEAN }
                    },
                }
            },
        });

        const jsonString = response.text;
        const result = JSON.parse(jsonString);

        if (result.irrelevant) {
            return null;
        }

        return result as TalkingPoint;

    } catch (error) {
        console.error(`Error generating talking point for "${article.title}":`, error);
        // Return null to indicate failure for this specific article, allowing the process to continue.
        return null;
    }
}