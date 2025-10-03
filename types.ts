
export interface TalkingPoint {
  headline: string;
  storySummary: string;
  storyUrl:string;
  davidTake: string[];
}

export interface RssArticle {
    title: string;
    link: string;
    pubDate: Date;
    description: string;
    source: string;
}