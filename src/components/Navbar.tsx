
"use client";

import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  IconButton,
  Button,
  MenuItem,
  Menu,
  Snackbar,
  PaletteMode,
  CircularProgress,
} from "@mui/material";

import {
  AccountCircle,
  Brightness3,
  Brightness7,
} from "@mui/icons-material";

import { User } from "@supabase/supabase-js";
import Image from "next/image";
import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import { styled } from "@mui/material/styles";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import AddReviewButton from "@/components/AddReviewButton";

const StyledLink = styled(Link)`
  text-decoration: none;
  color: inherit;

  &:hover {
    text-decoration: none;
  }
`;

// Validate permitted Penn email domains.
const isAllowedEmail = (email?: string): boolean => {
  if (!email) return false;

  const normalizedEmail = email.toLowerCase().trim();

  return (
    normalizedEmail.endsWith("@engineering.upenn.edu") ||
    normalizedEmail.endsWith("@seas.upenn.edu")
  );
};

function UserComponent({
  setEmailError,
}: {
  setEmailError: (open: boolean) => void;
}) {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleUserNavigation = (path: string) => {
    router.push(path);
    handleClose();
  };

  // Handle authentication and session changes.
  useEffect(() => {
    let isMounted = true;
    let signOutStarted = false;

    const handleSession = async (currentUser: User | null) => {
      if (!currentUser) {
        if (isMounted) {
          setUser(null);
          setAuthLoading(false);
        }
        return;
      }

      if (!isAllowedEmail(currentUser.email)) {
        if (isMounted) {
          setUser(null);
          setEmailError(true);
          setAuthLoading(false);
        }

        // Prevent duplicate sign-out requests.
        if (!signOutStarted) {
          signOutStarted = true;

          try {
            await supabase.auth.signOut();

            if (isMounted) {
              router.replace("/");
            }
          } catch (error) {
            console.error("Unauthorized user sign-out failed:", error);
          }
        }

        return;
      }

      if (isMounted) {
        setUser(currentUser);
        setAuthLoading(false);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user ?? null;

      // Keep the callback lightweight. Process session changes
      // after the auth callback has completed.
      queueMicrotask(() => {
        if (isMounted) {
          void handleSession(currentUser);
        }
      });
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [router, setEmailError]);

  // Handle logout.
  const handleLogout = async () => {
    track("Logout");
    handleClose();

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setEmailError(true);
      return;
    }

    setUser(null);
    router.replace("/");
  };

  // Handle Google OAuth login.
  const handleLogin = async () => {
    track("LoginClick");

    const baseUrl =
      process.env.NODE_ENV === "production"
        ? process.env.NEXT_PUBLIC_API_URL
        : "http://127.0.0.1:3000/";

    if (!baseUrl) {
      console.error("OAuth redirect URL is not configured.");
      setEmailError(true);
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: baseUrl,
      },
    });

    if (error) {
      console.error("Google login failed:", error.message);
      setEmailError(true);
    }
  };

  // Prevent login button flashing while checking the session.
  if (authLoading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", px: 2 }}>
        <CircularProgress size={22} color="inherit" />
      </Box>
    );
  }

  if (user) {
    return (
      <div>
        <IconButton
          onClick={handleMenu}
          size="large"
          edge="end"
          style={{ color: "white" }}
          aria-label="User account menu"
        >
          <AccountCircle />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={handleClose}
          onClick={handleClose}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                overflow: "visible",
                filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                mt: 1.5,

                "& .MuiAvatar-root": {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },

                "&:before": {
                  content: '""',
                  display: "block",
                  position: "absolute",
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: "background.paper",
                  transform: "rotate(45deg)",
                  zIndex: 0,
                },
              },
            },
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
        >
          <MenuItem
            onClick={() => {
              track("My-Reviews-Navbar-Clicked");
              handleUserNavigation("/reviews/my-reviews");
            }}
          >
            My Reviews
          </MenuItem>

          <MenuItem
            onClick={handleLogout}
            disabled={isSigningOut}
          >
            Logout
          </MenuItem>
        </Menu>
      </div>
    );
  }

  return (
    <Button
      onClick={handleLogin}
      style={{ color: "white" }}
    >
      LOGIN
    </Button>
  );
}

export default function Navbar({
  themeMode,
  setThemeMode,
}: {
  themeMode: PaletteMode;
  setThemeMode: Dispatch<SetStateAction<PaletteMode>>;
}) {
  const [emailError, setEmailError] = useState(false);

  function handleThemeChange() {
    track("ThemeChange");

    setThemeMode((prev) =>
      prev === "light" ? "dark" : "light"
    );
  }

  return (
    <AppBar
      position="static"
      sx={{ backgroundColor: "#011F5B" }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <StyledLink href="/">
            <Image
              src="/MOSA-Square-Logo-01.png"
              alt="UPenn Logo"
              height={36}
              width={36}
              style={{ backgroundColor: "white" }}
            />
          </StyledLink>

          <StyledLink
            href="/"
            onClick={() => track("MyMCIT-Icon-Click")}
          >
            <Typography
              variant="h6"
              component="div"
              sx={{ ml: 2 }}
            >
              MyMCIT
            </Typography>
          </StyledLink>

          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
            }}
          >
            <StyledLink
              href="/"
              onClick={() => track("Courses-Navbar-Click")}
            >
              <Typography
                variant="subtitle1"
                component="div"
                sx={{ ml: 2 }}
              >
                Courses
              </Typography>
            </StyledLink>

            <StyledLink
              href="/reviews"
              onClick={() => track("Reviews-Navbar-Click")}
            >
              <Typography
                variant="subtitle1"
                component="div"
                sx={{ ml: 2 }}
              >
                Reviews
              </Typography>
            </StyledLink>
          </Box>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <div style={{ marginRight: 10 }}>
            <AddReviewButton />
          </div>

          <IconButton
            color="inherit"
            onClick={handleThemeChange}
            aria-label="Toggle theme"
          >
            {themeMode === "light" ? (
              <Brightness7 />
            ) : (
              <Brightness3 />
            )}
          </IconButton>

          <UserComponent
            setEmailError={setEmailError}
          />
        </div>
      </Toolbar>

      <Snackbar
        open={emailError}
        autoHideDuration={6000}
        onClose={() => setEmailError(false)}
        message="Login failed. Please use your Engineering Penn email."
      />
    </AppBar>
  );
}
