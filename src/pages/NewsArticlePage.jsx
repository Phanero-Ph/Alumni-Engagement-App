import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { fetchData, STORAGE_KEYS } from "@/lib/storage";

const NewsArticlePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const news = fetchData(STORAGE_KEYS.NEWS) || [];
  const article = news.find(item => item.id === id);

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
          <Button onClick={() => navigate("/news")} className="flex items-center">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to News
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button
        onClick={() => navigate("/news")}
        variant="outline"
        className="mb-6 flex items-center"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to News
      </Button>

      <article className="prose lg:prose-xl max-w-none">
        <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
        <div className="text-gray-500 mb-6">
          {new Date(article.date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
          })}
        </div>

        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-[400px] object-cover rounded-lg mb-8"
        />

        <div className="space-y-4">
          {article.content.split('\n').map((paragraph, index) => (
            <p key={index} className="text-gray-700 leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </div>
  );
};

export default NewsArticlePage;