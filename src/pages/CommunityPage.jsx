import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2, AlertTriangle, ShieldAlert, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchData, saveData, STORAGE_KEYS, getCurrentUserFromStorage } from "@/lib/storage";
import { useToast } from "@/components/ui/use-toast";
import CreatePostForm from "@/components/community/CreatePostForm";
import PostCard from "@/components/community/PostCard";
import { usePermissions, PERMISSIONS } from "@/lib/permissions";

const CommunityPage = () => {
  const [allPosts, setAllPosts] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("feed");
  const { hasPermission } = usePermissions();
  const canModerateCommunity = hasPermission(PERMISSIONS.MODERATE_COMMUNITY);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const postsData = await fetchData(STORAGE_KEYS.POSTS) || [];
      const alumniData = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const userData = getCurrentUserFromStorage();

      setAllPosts(postsData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
      setAlumni(alumniData);
      setCurrentUser(userData);
    } catch (err) {
      console.error("Failed to load community data:", err);
      setError("Failed to load community feed. Please try again later.");
      toast({
        title: "Error Loading Data",
        description: "Could not fetch community data. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handlePostCreated = (newPost) => {
    setAllPosts(prevPosts => [newPost, ...prevPosts].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
  };

  const handleLike = async (postId) => {
    if (!currentUser) {
      toast({
        title: "Authentication required",
        description: "Please log in to like posts.",
        variant: "destructive",
      });
      return;
    }

    try {
      const updatedPosts = allPosts.map(post =>
        post.id === postId ? { ...post, likes: (post.likes || 0) + 1 } : post
      );
      await saveData(STORAGE_KEYS.POSTS, updatedPosts);
      setAllPosts(updatedPosts);
    } catch (err) {
      console.error("Failed to like post:", err);
      toast({
        title: "Error",
        description: "Failed to like the post. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCommentAdded = (postId, newComment) => {
    setAllPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...(post.comments || []), newComment]
        };
      }
      return post;
    }));
  };

  const handleDeletePost = async (postId) => {
    if (!canModerateCommunity) {
      toast({ title: "Permission Denied", description: "You do not have permission to delete posts.", variant: "destructive" });
      return;
    }
    if (window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
      try {
        const updatedPosts = allPosts.filter(post => post.id !== postId);
        await saveData(STORAGE_KEYS.POSTS, updatedPosts);
        setAllPosts(updatedPosts);
        toast({ title: "Post Deleted", description: "The post has been successfully deleted." });
      } catch (err) {
        console.error("Failed to delete post:", err);
        toast({ title: "Error", description: "Failed to delete the post. Please try again.", variant: "destructive" });
      }
    }
  };

  const handleApprovePost = async (postId) => {
    if (!canModerateCommunity) return;
    try {
      const updatedPosts = allPosts.map(p => p.id === postId ? { ...p, is_approved: true } : p);
      await saveData(STORAGE_KEYS.POSTS, updatedPosts);
      setAllPosts(updatedPosts);
      toast({ title: "Discussion Approved", description: "The discussion is now visible to the community." });
    } catch (err) {
      toast({ title: "Error", description: "Could not approve the discussion.", variant: "destructive" });
    }
  };

  const handleRejectPost = async (postId) => {
    if (!canModerateCommunity) return;
    if (window.confirm("Are you sure you want to reject and delete this discussion? This cannot be undone.")) {
      await handleDeletePost(postId);
    }
  };

  const getFilteredPosts = (type) => {
    if (canModerateCommunity) {
      if (type === "pending") {
        return allPosts.filter(post => post.type === 'discussion' && !post.is_approved);
      }
      if (type === "feed") return allPosts;
      return allPosts.filter(post => post.type === type);
    }

    if (type === "feed") {
      return allPosts.filter(p => p.is_approved || p.type !== 'discussion');
    }
    return allPosts.filter(p => p.type === type && (p.is_approved || p.type !== 'discussion'));
  };

  const renderPostList = (postType) => {
    const postsToDisplay = getFilteredPosts(postType);
    
    if (postsToDisplay.length === 0) {
      return (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            No {postType === "feed" ? "posts" : postType} yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {postType === 'pending' ? 'No discussions are awaiting approval.' : 'Be the first to share something!'}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {postsToDisplay.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUser={currentUser}
            alumni={alumni}
            onLike={handleLike}
            onCommentAdded={handleCommentAdded}
            onDeletePost={handleDeletePost}
            canModerate={canModerateCommunity}
            onApprove={handleApprovePost}
            onReject={handleRejectPost}
          />
        ))}
      </div>
    );
  };

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 },
  };

  const pageTransition = {
    type: "tween",
    ease: "anticipate",
    duration: 0.5,
  };

  const TABS_CONFIG = [
    { value: "feed", label: "Community Feed" },
    { value: "discussions", label: "Discussions" },
    { value: "questions", label: "Questions & Answers" },
  ];

  if (canModerateCommunity) {
    const pendingCount = getFilteredPosts('pending').length;
    TABS_CONFIG.push({ 
      value: "pending", 
      label: `Pending Approval ${pendingCount > 0 ? `(${pendingCount})` : ''}`,
      className: pendingCount > 0 ? 'text-yellow-600 dark:text-yellow-400' : ''
    });
  }

  return (
    <motion.div 
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="max-w-4xl mx-auto px-2 sm:px-4 lg:px-8 py-8 sm:py-12"
    >
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600 dark:from-primary-light dark:to-purple-400">
          Alumni Community Hub
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Connect, share, and engage with fellow alumni.
        </p>
      </div>

      <Tabs defaultValue="feed" className="mb-8" onValueChange={setActiveTab}>
        <TabsList className={`grid w-full grid-cols-1 sm:grid-cols-${canModerateCommunity ? 4 : 3} mb-6 bg-gray-100 dark:bg-slate-800 p-1 rounded-lg`}>
          {TABS_CONFIG.map(tab => (
            <TabsTrigger 
              key={tab.value} 
              value={tab.value} 
              className={`data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-md ${tab.className || ''}`}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-12 text-gray-700 dark:text-gray-300">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <span className="text-xl font-medium">Loading Community...</span>
            <p className="text-sm text-gray-500 dark:text-gray-400">Please wait a moment.</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-6 rounded-lg shadow-md">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-500 dark:text-red-400" />
            <h3 className="text-xl font-semibold mb-2">Oops! Something went wrong.</h3>
            <p className="mb-4">{error}</p>
            <Button onClick={loadInitialData} variant="destructive">
              Try Again
            </Button>
          </div>
        ) : (
          <>
            <TabsContent value="feed" className="space-y-8">
              <Card className="bg-white dark:bg-slate-800 shadow-lg">
                <CardHeader className="pb-3">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Share with the community</h3>
                </CardHeader>
                <CardContent>
                  <CreatePostForm currentUser={currentUser} onPostCreated={handlePostCreated} postType="feed" />
                </CardContent>
              </Card>
              {renderPostList("feed")}
            </TabsContent>

            <TabsContent value="discussions" className="space-y-8">
              <Card className="bg-white dark:bg-slate-800 shadow-lg">
                <CardHeader className="pb-3">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Start a New Discussion</h3>
                </CardHeader>
                <CardContent>
                  <CreatePostForm currentUser={currentUser} onPostCreated={handlePostCreated} postType="discussion" />
                </CardContent>
              </Card>
              {renderPostList("discussions")}
            </TabsContent>

            <TabsContent value="questions" className="space-y-8">
              <Card className="bg-white dark:bg-slate-800 shadow-lg">
                <CardHeader className="pb-3">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Ask a Question</h3>
                </CardHeader>
                <CardContent>
                  <CreatePostForm currentUser={currentUser} onPostCreated={handlePostCreated} postType="question" />
                </CardContent>
              </Card>
              {renderPostList("questions")}
            </TabsContent>

            {canModerateCommunity && (
              <TabsContent value="pending" className="space-y-8">
                <Card className="bg-white dark:bg-slate-800 shadow-lg border-2 border-yellow-400 dark:border-yellow-500">
                  <CardHeader className="pb-3">
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Discussions Pending Approval</h3>
                  </CardHeader>
                  <CardContent>
                    {renderPostList("pending")}
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </>
        )}
      </Tabs>
    </motion.div>
  );
};

export default CommunityPage;