import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Only checkout needs an account. Payment callbacks, webhooks and the success page must stay
// public: the gateways call them without a session. Sanity Studio has its own sign-in.
const needsSignIn = createRouteMatcher(["/checkout"]);

export default clerkMiddleware(async (auth, req) => {
  if (needsSignIn(req)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    // Clerk's background sync route
    "/__clerk/(.*)",
  ],
};
