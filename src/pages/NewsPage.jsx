import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash, Calendar, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import EditNewsDialog from "@/components/news/EditNewsDialog";
import { useToast } from "@/components/ui/use-toast";
import { usePermissions, PERMISSIONS } from "@/lib/permissions";

const NewsPage = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [newsArticles, setNewsArticles] = useState([]);
  const { toast } = useToast();
  const { hasPermission } = usePermissions();
  const canManageNews = hasPermission(PERMISSIONS.MANAGE_NEWS);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/news');
      const data = await response.json();
      setNewsArticles(Array.isArray(data.news) ? data.news : []);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load news', variant: 'destructive' });
      setNewsArticles([]);
    }
  };

  const handleEdit = (article) => {
    if (!canManageNews) {
      toast({ title: "Permission Denied", description: "You don't have permission to edit news.", variant: "destructive" });
      return;
    }
    setSelectedArticle(article);
    setIsDialogOpen(true);
  };

  const handleDelete = async (articleId) => {
    if (!canManageNews) {
      toast({ title: "Permission Denied", description: "You don't have permission to delete news.", variant: "destructive" });
      return;
    }
    if (window.confirm("Are you sure you want to delete this article?")) {
      try {
        const response = await fetch(`http://localhost:3002/api/news/${articleId}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) {
          throw new Error('Failed to delete article');
        }
        
        // Refresh the news list after successful deletion
        fetchNews();
        toast({
          title: "Success",
          description: "Article deleted successfully",
        });
      } catch (error) {
        console.error('Delete error:', error);
        toast({
          title: "Error",
          description: "Failed to delete article",
          variant: "destructive",
        });
      }
    }
  };

  const handleCreateNew = () => {
    if (!canManageNews) {
      toast({ title: "Permission Denied", description: "You don't have permission to add news.", variant: "destructive" });
      return;
    }
    setSelectedArticle(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = (success = false) => {
    setIsDialogOpen(false);
    setSelectedArticle(null);
    if (success) {
      fetchNews();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-purple-900/30">
      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">Latest News</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Stay updated with the latest announcements and stories</p>
          </div>
          {canManageNews && (
            <Button 
              onClick={handleCreateNew}
              className="bg-blue-600 hover:bg-blue-700 text-white dark:bg-primary dark:hover:bg-primary/90"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add News
            </Button>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {newsArticles.map((article) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="group h-full overflow-hidden hover:shadow-xl transition-all duration-300 bg-white dark:bg-slate-800">
                <div className="aspect-video overflow-hidden">
                  <img
                    src={article.image || article.image_url || 'https://via.placeholder.com/400x225/cccccc/666666?text=No+Image'}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x225/cccccc/666666?text=No+Image';
                    }}
                  />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
                    <Calendar className="h-4 w-4 mr-2" />
                    {article.date ? new Date(article.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    }) : new Date(article.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    })}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-primary-light transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 line-clamp-3">
                    {article.content?.substring(0, 150)}...
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-slate-700">
                    <Link 
                      to={`/news/${article.id}`}
                      className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-primary-light dark:hover:text-primary font-medium"
                    >
                      Read More
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                    {canManageNews && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(article)}
                          className="h-8 w-8 dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-700"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(article.id)}
                          className="h-8 w-8 text-red-500 hover:text-red-600 dark:border-slate-600 dark:text-red-400 dark:hover:bg-slate-700 dark:hover:text-red-500"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        {newsArticles.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">No News Yet</h3>
            <p className="text-gray-500 dark:text-gray-400">Check back later for updates or add a new article if you're an admin.</p>
          </div>
        )}

        {canManageNews && (
          <EditNewsDialog
            isOpen={isDialogOpen}
            onClose={handleDialogClose}
            article={selectedArticle}
            isEditing={!!selectedArticle}
          />
        )}
      </div>
    </div>
  );
};

export default NewsPage;