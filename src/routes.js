import { lazy, Suspense } from "react";
import { Navigate, useRoutes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AuthMainLayout from "layouts/AuthMainLayout";
import Home from "pages/main/Home";
import Page404 from "pages/main/Page404";
import OvalLoading from "components/loading/OvalLoading";

// Every page but the home page is its own chunk: a guest opening an
// invitation from Zalo downloads the invitation, not the blog or stories.
const SignIn = lazy(() => import("./pages/auth/SignIn"));
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const SelectChap = lazy(() => import("./pages/story/SelectChap"));
const Story = lazy(() => import("./pages/story/Story"));
const ShortStory = lazy(() => import("pages/story/ShortStory"));
const StoryList = lazy(() => import("./pages/story/StoryList"));
const FacebookDataDeletionInstructions = lazy(() => import("pages/document/FacebookDataDeletionInstructions"));
const PrivacyPolicy = lazy(() => import("pages/document/PrivacyPolicy"));
const BlogList = lazy(() => import("pages/blog/BlogList"));
const Blog = lazy(() => import("pages/blog/Blog"));
const CreateBlog = lazy(() => import("pages/blog/CreateBlog"));
const InvitationCard = lazy(() => import("pages/invitation/InvitationCard"));
const InvitationList = lazy(() => import("pages/invitation/InvitationList"));
const Event = lazy(() => import("pages/invitation/Event"));
const Ledger = lazy(() => import("pages/invitation/Ledger"));
const Budget = lazy(() => import("pages/invitation/Budget"));
const Checklist = lazy(() => import("pages/invitation/Checklist"));
const Seating = lazy(() => import("pages/invitation/Seating"));
const SeatingSheet = lazy(() => import("pages/invitation/SeatingSheet"));
const GuestbookSheet = lazy(() => import("pages/invitation/GuestbookSheet"));
const LabelSheet = lazy(() => import("pages/invitation/LabelSheet"));
const ShuttleSheet = lazy(() => import("pages/invitation/ShuttleSheet"));
const MenuSheet = lazy(() => import("pages/invitation/MenuSheet"));
const LuckyDraw = lazy(() => import("pages/invitation/LuckyDraw"));
const CreateEvent = lazy(() => import("pages/invitation/CreateEvent"));
const FortuneHome = lazy(() => import("pages/fortune/FortuneHome"));
const Numerology = lazy(() => import("pages/fortune/Numerology"));
const TuVi = lazy(() => import("pages/fortune/TuVi"));
const FortuneProfiles = lazy(() => import("pages/fortune/Profiles"));
const Almanac = lazy(() => import("pages/fortune/Almanac"));
const Compat = lazy(() => import("pages/fortune/Compat"));
const ReadingListPage = lazy(() => import("pages/reading/ReadingListPage"));
const WeddingHub = lazy(() => import("pages/wedding/WeddingHub"));
const ChooseDate = lazy(() => import("pages/wedding/ChooseDate"));
const GiftCalculator = lazy(() => import("pages/wedding/GiftCalculator"));
const PublicInvitation = lazy(() => import("pages/invitation/PublicInvitation"));
const ShortLink = lazy(() => import("pages/invitation/ShortLink"));
const DemoInvitation = lazy(() => import("pages/invitation/DemoInvitation"));
const LiveScreen = lazy(() => import("pages/invitation/LiveScreen"));
const Desk = lazy(() => import("pages/invitation/Desk"));
const JoinCohost = lazy(() => import("pages/invitation/JoinCohost"));
const SurpriseOpen = lazy(() => import("pages/surprise/SurpriseOpen"));
const SurpriseList = lazy(() => import("pages/surprise/SurpriseList"));
const SurpriseForm = lazy(() => import("pages/surprise/SurpriseForm"));
const SurpriseDetail = lazy(() => import("pages/surprise/SurpriseDetail"));
const FintechHub = lazy(() => import("pages/fintech/FintechHub"));
const SavingsFundFlow = lazy(() => import("pages/fintech/SavingsFundFlow"));
const BillpayFlow = lazy(() => import("pages/fintech/BillpayFlow"));
const MoneyMovement = lazy(() => import("pages/fintech/MoneyMovement"));
const BankMoney = lazy(() => import("pages/fintech/BankMoney"));

const withSuspense = (element) => (
  <Suspense fallback={<OvalLoading />}>{element}</Suspense>
);

export default function Router() {
  return useRoutes([
    {
      element: <MainLayout hideHeader />,
      children: [
        { path: 'sign-in', element: withSuspense(<SignIn />) },
        { path: 'sign-up', element: withSuspense(<SignUp />) },
        // The e-card has its own full-screen design
        { path: '/invitations/:id', element: withSuspense(<InvitationCard />) },
        { path: '/e/:eventId', element: withSuspense(<PublicInvitation />) },
        // The shared card by its short link (/c/minh-lan)
        { path: '/c/:slug', element: withSuspense(<ShortLink />) },
        { path: '/thiep-mau', element: withSuspense(<DemoInvitation />) },
        { path: '/thiep-mau/:theme', element: withSuspense(<DemoInvitation />) },
        // The wishes wall shown on a TV at the party
        { path: '/man-hinh/mau', element: withSuspense(<LiveScreen demo />) },
        { path: '/man-hinh/:eventId/:key', element: withSuspense(<LiveScreen />) },
        // The reception desk, on the phones of whoever welcomes guests
        { path: '/don-khach/:eventId/:key', element: withSuspense(<Desk />) },
        // The seating plan to print (the host's; no site header on paper)
        { path: '/events/:eventId/xep-ban/in', element: withSuspense(<SeatingSheet />) },
        // The guestbook to print or keep as a PDF
        { path: '/events/:eventId/loi-chuc/in', element: withSuspense(<GuestbookSheet />) },
        // Name and QR labels for paper invitations
        { path: '/events/:eventId/tem-thiep/in', element: withSuspense(<LabelSheet />) },
        // Who rides each bus, to tick off as guests get on
        { path: '/events/:eventId/xe/in', element: withSuspense(<ShuttleSheet />) },
        // Menu cards for the tables
        { path: '/events/:eventId/thuc-don/in', element: withSuspense(<MenuSheet />) },
        // The lucky draw, full screen on the projector at the party
        { path: '/events/:eventId/quay-so', element: withSuspense(<LuckyDraw />) },
        // A birthday surprise: the password, the candles, the letter, the gift
        { path: '/qua/:id', element: withSuspense(<SurpriseOpen />) },
      ]
    },
    {
      element: <MainLayout />,
      children: [
        { path: '/404', element: <Page404 /> },
        { path: '/documents/facebook-data-deletion-instructions-url', element: withSuspense(<FacebookDataDeletionInstructions />) },
        { path: '/chinh-sach-bao-mat', element: withSuspense(<PrivacyPolicy />) },
      ]
    },

    // Public routes
    {
      element: <AuthMainLayout />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/stories', element: withSuspense(<StoryList />) },
        { path: '/stories/long-stories/:storySlug', element: withSuspense(<SelectChap />) },
        { path: '/stories/long-stories/:storySlug/:chapSlug', element: withSuspense(<Story />) },
        { path: '/stories/short-stories/:storySlug', element: withSuspense(<ShortStory />) },
        { path: '/blogs', element: withSuspense(<BlogList />) },
        { path: '/blogs/:blogSlug', element: withSuspense(<Blog />) },
        { path: '/fortune', element: withSuspense(<FortuneHome />) },
        { path: '/fortune/numerology', element: withSuspense(<Numerology />) },
        { path: '/fortune/tu-vi', element: withSuspense(<TuVi />) },
        { path: '/fortune/lich', element: withSuspense(<Almanac />) },
        { path: '/fortune/hop-tuoi', element: withSuspense(<Compat />) },
        { path: '/doc-sau', element: withSuspense(<ReadingListPage />) },
        { path: '/fintech', element: withSuspense(<FintechHub />) },
        { path: '/fintech/savings-fund', element: withSuspense(<SavingsFundFlow />) },
        { path: '/fintech/billpay', element: withSuspense(<BillpayFlow />) },
        { path: '/fintech/money-movement', element: withSuspense(<MoneyMovement />) },
        { path: '/fintech/bank-money', element: withSuspense(<BankMoney />) },
        { path: '/cuoi-hoi', element: withSuspense(<WeddingHub />) },
        { path: '/cuoi-hoi/chon-ngay', element: withSuspense(<ChooseDate />) },
        { path: '/cuoi-hoi/tien-mung', element: withSuspense(<GiftCalculator />) },
        // The host's link to manage an event with them: open before signing in
        { path: '/cung-quan-ly/:eventId/:key', element: withSuspense(<JoinCohost />) },
      ]
    },

    // Protected routes
    {
      element: <AuthMainLayout isProtected={true} />,
      children: [
        { path: '/blogs/create', element: withSuspense(<CreateBlog />) },
        { path: '/blogs/:blogSlug/edit', element: withSuspense(<CreateBlog key="edit" />) },
        { path: '/events', element: withSuspense(<InvitationList />) },
        { path: '/events/create', element: withSuspense(<CreateEvent />) },
        { path: '/events/:eventId/edit', element: withSuspense(<CreateEvent key="edit" />) },
        { path: '/events/:eventId', element: withSuspense(<Event />) },
        { path: '/events/:eventId/so-mung', element: withSuspense(<Ledger />) },
        { path: '/events/:eventId/thu-chi', element: withSuspense(<Budget />) },
        { path: '/events/:eventId/viec-can-lam', element: withSuspense(<Checklist />) },
        { path: '/events/:eventId/xep-ban', element: withSuspense(<Seating />) },
        { path: '/fortune/profiles', element: withSuspense(<FortuneProfiles />) },
        { path: '/qua-bi-mat', element: withSuspense(<SurpriseList />) },
        { path: '/qua-bi-mat/tao', element: withSuspense(<SurpriseForm key="new" />) },
        { path: '/qua-bi-mat/:id', element: withSuspense(<SurpriseDetail />) },
        { path: '/qua-bi-mat/:id/sua', element: withSuspense(<SurpriseForm key="edit" />) },
      ]
    },

    { path: '*', element: <Navigate to="/404" replace /> }
  ])
}
