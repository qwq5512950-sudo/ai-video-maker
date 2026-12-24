import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { translations } from './i18n/translations';
import { AuthPage } from './pages/AuthPage';
import { CreateVideoPage } from './pages/CreateVideoPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { MyProjectsPage } from './pages/MyProjectsPage';
import { PricingPage } from './pages/PricingPage';
import { dataService, getSavedLanguage, saveLanguage } from './services/dataService';
import {
  edgeVideoService,
  type EdgeDispatchResult,
  type StudioExecutionMode,
} from './services/edgeVideoService';
import type {
  AspectRatio,
  DurationSeconds,
  Language,
  PageRoute,
  PlanId,
  StudioDraft,
  UserProfile,
  VideoGenerationSegment,
  VideoRequest,
  VideoStyleId,
} from './types';

const DEFAULT_DRAFT: StudioDraft = {
  prompt: '',
  style: 'cinematic',
  durationSeconds: 10,
  aspectRatio: '16:9',
};

export default function App() {
  const [lang, setLang] = useState<Language>(() => getSavedLanguage());
  const [route, setRoute] = useState<PageRoute>('home');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [requests, setRequests] = useState<VideoRequest[]>([]);
  const [projects, setProjects] = useState<VideoRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [postAuthRoute, setPostAuthRoute] = useState<PageRoute>('dashboard');
  const [draft, setDraft] = useState<StudioDraft>(DEFAULT_DRAFT);
  const [loadingSession, setLoadingSession] = useState(true);

  const t = translations[lang];

  // Sync HTML lang and dir (Arabic RTL default, English LTR)
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    html.classList.add('dark');
    saveLanguage(lang);
  }, [lang]);

  // Load initial user session, requests, and projects
  const loadUserWorkspace = useCallback(async (profile: UserProfile | null) => {
    setUser(profile);
    if (profile) {
      setRequestsLoading(true);
      setRequestsError(null);
      try {
        const [requestItems, projectItems] = await Promise.all([
          dataService.listVideoRequests(profile.id),
          dataService.listVideoProjects(profile.id),
        ]);
        setRequests(requestItems);
        setProjects(projectItems);
      } catch (err) {
        setRequestsError(err instanceof Error ? err.message : 'LOAD_FAILED');
      } finally {
        setRequestsLoading(false);
      }
    } else {
      setRequests([]);
      setProjects([]);
      setRequestsError(null);
    }
  }, []);

  const refreshRequests = useCallback(async () => {
    if (!user) return;
    setRequestsLoading(true);
    setRequestsError(null);
    try {
      const [requestItems, projectItems] = await Promise.all([
        dataService.listVideoRequests(user.id),
        dataService.listVideoProjects(user.id),
      ]);
      setRequests(requestItems);
      setProjects(projectItems);
    } catch (err) {
      setRequestsError(err instanceof Error ? err.message : 'LOAD_FAILED');
    } finally {
      setRequestsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await dataService.getCurrentSession();
        if (active) {
          await loadUserWorkspace(session);
        }
      } catch {
        if (active) {
          setUser(null);
          setRequests([]);
          setProjects([]);
        }
      } finally {
        if (active) setLoadingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadUserWorkspace]);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleAuthSuccess = async (profile: UserProfile) => {
    await loadUserWorkspace(profile);
    const targetRoute = postAuthRoute;
    setPostAuthRoute('dashboard');
    navigate(targetRoute);
  };

  const handleLogout = async () => {
    await dataService.logoutUser();
    setPostAuthRoute('dashboard');
    await loadUserWorkspace(null);
    navigate('home');
  };

  const handleSelectStyleForStudio = (style: VideoStyleId) => {
    setDraft((prev) => ({ ...prev, style }));
    navigate('create');
  };

  const handleSelectRatioForStudio = (aspectRatio: AspectRatio) => {
    setDraft((prev) => ({ ...prev, aspectRatio }));
    navigate('create');
  };

  const handleCreateRequest = async (
    nextDraft: StudioDraft,
    mode: StudioExecutionMode
  ): Promise<{ request: VideoRequest; edgeResult: EdgeDispatchResult }> => {
    if (!user) throw new Error('AUTH_REQUIRED');
    const created = await dataService.createVideoRequest({
      userId: user.id,
      prompt: nextDraft.prompt,
      style: nextDraft.style,
      durationSeconds: nextDraft.durationSeconds,
      aspectRatio: nextDraft.aspectRatio,
    });
    if (nextDraft.targetDurationSeconds) {
      await dataService.createVideoOutline({
        userId: created.userId,
        requestId: created.id,
        prompt: nextDraft.prompt,
        targetDurationSeconds: nextDraft.targetDurationSeconds,
      });
    }
    const edgeResult = await edgeVideoService.dispatchVideoRequest({
      requestId: created.id,
      userId: created.userId,
      mode,
      action: 'dispatch',
    });
    // Re-query persisted requests and projects so History and My Projects immediately reflect DB state
    try {
      const [latestRequests, latestProjects] = await Promise.all([
        dataService.listVideoRequests(created.userId),
        dataService.listVideoProjects(created.userId),
      ]);
      setRequests(
        latestRequests.some((item) => item.id === created.id)
          ? latestRequests
          : [created, ...latestRequests]
      );
      setProjects(latestProjects.length > 0 ? latestProjects : [created]);
      setRequestsError(null);
    } catch {
      setRequests((prev) => [created, ...prev]);
      setProjects((prev) => [created, ...prev]);
    }
    return { request: created, edgeResult };
  };

  const handleActivateDemoMode = async () => {
    const demoProfile = await dataService.loginDemoWorkspace(lang);
    await loadUserWorkspace(demoProfile);
  };

  const handleCheckEdgeStatus = async (project: VideoRequest): Promise<EdgeDispatchResult> => {
    const result = await edgeVideoService.dispatchVideoRequest({
      requestId: project.requestId ?? project.id,
      userId: project.userId,
      mode: 'provider',
      action: project.providerJobId ? 'status' : 'dispatch',
    });

    const activeUserId = user?.id ?? project.userId;
    try {
      const [latestRequests, latestProjects] = await Promise.all([
        dataService.listVideoRequests(activeUserId),
        dataService.listVideoProjects(activeUserId),
      ]);
      setRequests(latestRequests);
      setProjects(latestProjects);
    } catch {
      // Preserve existing state if refresh fails after edge status check
    }

    return result;
  };

  const handleListVideoSegments = async (project: VideoRequest): Promise<VideoGenerationSegment[]> => {
    return dataService.listVideoSegments(user?.id ?? project.userId, project.requestId ?? project.id);
  };

  const handleUpdateVideoSegment = async (params: {
    project: VideoRequest;
    segment: VideoGenerationSegment;
    prompt: string;
  }): Promise<VideoGenerationSegment> => {
    const updated = await dataService.updateVideoSegmentPrompt({
      userId: user?.id ?? params.project.userId,
      requestId: params.project.requestId ?? params.project.id,
      segmentId: params.segment.id,
      segmentIndex: params.segment.segmentIndex,
      prompt: params.prompt,
    });
    return updated;
  };

  const handleUpdateProject = async (params: {
    requestId: string;
    title: string;
    prompt: string;
    style: VideoStyleId;
    durationSeconds: DurationSeconds;
    aspectRatio: AspectRatio;
  }): Promise<VideoRequest> => {
    if (!user) throw new Error('AUTH_REQUIRED');
    const updated = await dataService.updateVideoProject({
      userId: user.id,
      projectId: params.requestId,
      title: params.title,
      prompt: params.prompt,
      style: params.style,
      durationSeconds: params.durationSeconds,
      aspectRatio: params.aspectRatio,
    });
    const [latestRequests, latestProjects] = await Promise.all([
      dataService.listVideoRequests(user.id).catch(() => requests),
      dataService.listVideoProjects(user.id).catch(() =>
        projects.map((item) => (item.id === updated.id ? updated : item))
      ),
    ]);
    setRequests(latestRequests);
    setProjects(latestProjects);
    return updated;
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user) return;
    await dataService.deleteVideoProject(user.id, projectId);
    const [latestRequests, latestProjects] = await Promise.all([
      dataService.listVideoRequests(user.id).catch(() =>
        requests.filter((item) => item.id !== projectId)
      ),
      dataService.listVideoProjects(user.id).catch(() =>
        projects.filter((item) => item.id !== projectId)
      ),
    ]);
    setRequests(latestRequests);
    setProjects(latestProjects);
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (!user) return;
    await dataService.deleteVideoRequest(user.id, requestId);
    setRequests((prev) => prev.filter((item) => item.id !== requestId));
    setProjects((prev) =>
      prev.filter((item) => item.requestId !== requestId && item.id !== requestId)
    );
  };

  const handleReuseRequest = (req: VideoRequest) => {
    setDraft({
      prompt: req.prompt,
      style: req.style,
      durationSeconds: req.durationSeconds,
      aspectRatio: req.aspectRatio,
    });
    navigate('create');
  };

  const handleSelectPlan = async (planId: PlanId) => {
    if (!user) {
      navigate('login');
      return;
    }
    const updated = await dataService.selectPlanPreview(user.id, planId);
    setUser(updated);
  };

  const renderPage = () => {
    if (loadingSession && (route === 'dashboard' || route === 'history' || route === 'projects')) {
      return (
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-white/10" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
            <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
          </div>
        </div>
      );
    }

    switch (route) {
      case 'home':
        return (
          <HomePage
            t={t}
            lang={lang}
            onNavigate={navigate}
            onSelectStyleForStudio={handleSelectStyleForStudio}
            onSelectRatioForStudio={handleSelectRatioForStudio}
          />
        );
      case 'login':
        return (
          <AuthPage
            mode="login"
            t={t}
            lang={lang}
            onSuccess={handleAuthSuccess}
            onSwitchMode={navigate}
          />
        );
      case 'register':
        return (
          <AuthPage
            mode="register"
            t={t}
            lang={lang}
            onSuccess={handleAuthSuccess}
            onSwitchMode={navigate}
          />
        );
      case 'dashboard':
        if (!user) {
          return (
            <AuthPage
              mode="login"
              t={t}
              lang={lang}
              onSuccess={handleAuthSuccess}
              onSwitchMode={navigate}
            />
          );
        }
        return (
          <DashboardPage
            t={t}
            lang={lang}
            user={user}
            requests={requests}
            onNavigate={navigate}
            onReuseRequest={handleReuseRequest}
          />
        );
      case 'create':
        return (
          <CreateVideoPage
            t={t}
            lang={lang}
            user={user}
            draft={draft}
            onUpdateDraft={setDraft}
            onCreateRequest={handleCreateRequest}
            onActivateDemoMode={handleActivateDemoMode}
            onRequireAuth={() => {
              setPostAuthRoute('create');
              navigate('login');
            }}
            onNavigate={navigate}
          />
        );
      case 'projects':
        if (!user) {
          return (
            <AuthPage
              mode="login"
              t={t}
              lang={lang}
              onSuccess={handleAuthSuccess}
              onSwitchMode={navigate}
            />
          );
        }
        return (
          <MyProjectsPage
            t={t}
            lang={lang}
            requests={projects}
            loading={requestsLoading}
            errorCode={requestsError}
            onRefresh={refreshRequests}
            onUpdateProject={handleUpdateProject}
            onListVideoSegments={handleListVideoSegments}
            onUpdateVideoSegment={handleUpdateVideoSegment}
            onDeleteProject={handleDeleteProject}
            onCheckEdgeStatus={handleCheckEdgeStatus}
            onReuseInStudio={handleReuseRequest}
            onNavigate={navigate}
          />
        );
      case 'history':
        if (!user) {
          return (
            <AuthPage
              mode="login"
              t={t}
              lang={lang}
              onSuccess={handleAuthSuccess}
              onSwitchMode={navigate}
            />
          );
        }
        return (
          <HistoryPage
            t={t}
            lang={lang}
            requests={requests}
            loading={requestsLoading}
            errorCode={requestsError}
            onRefresh={refreshRequests}
            onReuseRequest={handleReuseRequest}
            onDeleteRequest={handleDeleteRequest}
            onNavigate={navigate}
          />
        );
      case 'pricing':
        return (
          <PricingPage
            t={t}
            user={user}
            onSelectPlan={handleSelectPlan}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#07080D] text-slate-100">
      <Navbar
        t={t}
        lang={lang}
        currentRoute={route}
        user={user}
        onNavigate={navigate}
        onToggleLanguage={handleToggleLanguage}
        onLogout={handleLogout}
      />
      <main className="flex-1">{renderPage()}</main>
      <Footer t={t} onNavigate={navigate} onToggleLanguage={handleToggleLanguage} />
    </div>
  );
}
