import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import { IoCreateOutline, IoSearchOutline, IoClose } from 'react-icons/io5';
import PageHeader from 'components/PageHeader';
import BlogItem from 'components/blog/BlogItem';
import { PostCardSkeleton } from 'components/cards/PostCard';
import RequestSignInDialog from 'components/dialog/RequestSignInDialog';
import { useUserInfo } from 'customHooks/useUserInfo';
import { request } from 'util/request';
import { handleCheckLoggedIn } from "util/authHelper";
import { getSortingValue } from 'util/stringUtil';
import { searchItems } from 'util/search';
import { blogPostKey, reactionApi } from 'util/reaction';

const PAGE_SIZE = 12;

export default function BlogList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [userInfo] = useUserInfo();
  const [blogs, setBlogs] = useState([]);
  // Filled when the API pages the list; an older API sends everything at once
  const [paging, setPaging] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showRequestLoginDialog, setShowRequestLoginDialog] = useState(false);
  const sort = getSortingValue(searchParams.get('sort'));
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const latestRequest = useRef(0);
  const isLoggedIn = useMemo(
    () => handleCheckLoggedIn(userInfo.sessionExp)
    , [userInfo]
  )

  function handleClickWriteBlog() {
    if (!isLoggedIn) {
      setShowRequestLoginDialog(true);
      return;
    }
    navigate('/blogs/create');
  }

  function onSorting(_, value) {
    if (!value) {
      return;
    }
    setSearchParams(prev => {
      prev.set('sort', value);
      return prev;
    }, { replace: true });
    loadPage({ sort: value, q: query, page: 1 });
  }

  /** Loads one page; page 1 replaces the list, later pages add to it. */
  async function loadPage({ sort, q, page }) {
    const requestId = ++latestRequest.current;
    const first = page === 1;
    // Skeletons only on the first load; a new search keeps the old cards until the answer
    if (!first) {
      setIsLoadingMore(true);
    }
    try {
      const params = new URLSearchParams({ sort: getSortingValue(sort), limit: String(PAGE_SIZE), page: String(page) });
      if (q?.trim()) {
        params.set('q', q.trim());
      }
      const res = await request.get(`api/blogs?${params.toString()}`);
      if (requestId !== latestRequest.current || !Array.isArray(res.blogs)) {
        return;
      }
      const paged = typeof res.total === 'number';
      setPaging(paged ? { page: res.page, total: res.total, hasMore: res.hasMore } : null);
      setBlogs(current => (first ? res.blogs : [...current, ...res.blogs]));
      populateHearts(res.blogs);
    } catch (err) {
      console.log(err);
    } finally {
      if (requestId === latestRequest.current) {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    }
  }

  async function populateHearts(newBlogs) {
    try {
      const counts = await reactionApi.counts(newBlogs.map(blog => blogPostKey(blog.slug)));
      setBlogs(current => current.map(blog => {
        const key = blogPostKey(blog.slug);
        return key in counts ? { ...blog, hearts: counts[key] ?? 0 } : blog;
      }));
    } catch (err) {
      console.log(err);
    }
  }

  function handleSearch(value) {
    setQuery(value);
    setSearchParams(prev => {
      if (value.trim()) {
        prev.set('q', value);
      } else {
        prev.delete('q');
      }
      return prev;
    }, { replace: true });
  }

  // The server searches once typing pauses
  const isFirstSearch = useRef(true);
  useEffect(() => {
    if (isFirstSearch.current) {
      isFirstSearch.current = false;
      return;
    }
    if (!paging && blogs.length > 0) {
      // An older API sent the whole list: search it here
      return;
    }
    const timer = setTimeout(() => loadPage({ sort, q: query, page: 1 }), 300);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const isSearching = query.trim().length > 0;
  const results = useMemo(
    () => (paging || !isSearching
      ? blogs
      : searchItems(blogs, query, blog => `${blog.title} ${blog.author?.name ?? ''}`)),
    [blogs, query, paging, isSearching]
  );
  const total = paging ? paging.total : blogs.length;

  useEffect(() => {
    document.title = "Blog | FollMe";
    loadPage({ sort: searchParams.get('sort'), q: query, page: 1 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const showFeatured = !isSearching && sort === '-updatedAt' && blogs.length > 2;
  const [featured, ...rest] = results;

  return (
    <div className="container page">
      <PageHeader
        eyebrow="Blog"
        title="Ghi chép kỹ thuật"
        description="Những điều mình học được khi xây dựng phần mềm — từ thiết kế cơ sở dữ liệu, giao thức web cho tới Git và hơn thế nữa."
        actions={
          <Button variant="contained" size="large" startIcon={<IoCreateOutline />} onClick={handleClickWriteBlog}>
            Viết blog
          </Button>
        }
      />

      <div className="toolbar">
        <div className="toolbar__group">
          <TextField
            size="small"
            placeholder="Tìm bài viết…"
            value={query}
            onChange={e => handleSearch(e.target.value)}
            inputProps={{ 'aria-label': 'Tìm bài viết' }}
            sx={{ width: { xs: '100%', sm: 280 } }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><IoSearchOutline /></InputAdornment>,
              endAdornment: query && (
                <InputAdornment position="end">
                  <IconButton size="small" aria-label="Xóa tìm kiếm" onClick={() => handleSearch('')}>
                    <IoClose />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <ToggleButtonGroup value={sort} exclusive onChange={onSorting} aria-label="Sắp xếp" size="small">
            <ToggleButton value="-updatedAt">Mới nhất</ToggleButton>
            <ToggleButton value="updatedAt">Cũ nhất</ToggleButton>
          </ToggleButtonGroup>
        </div>
        {!isLoading && (
          <span className="toolbar__count">
            {isSearching
              ? (paging ? `${total} kết quả` : `${results.length} / ${total} bài viết`)
              : `${total} bài viết`}
          </span>
        )}
      </div>

      {
        isLoading ? (
          <div className="card-grid">
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : blogs.length <= 0 && !isSearching ? (
          <div className="empty-state">Hiện chưa có blog nào.</div>
        ) : results.length <= 0 ? (
          <div className="empty-state">Không có bài viết nào khớp với “{query}”.</div>
        ) : (
          <>
            {showFeatured && (
              <div className="fade-up" style={{ marginBottom: 24 }}>
                <BlogItem blog={featured} variant="featured" />
              </div>
            )}
            <div className="card-grid stagger">
              {(showFeatured ? rest : results).map(blog =>
                <BlogItem key={blog._id} blog={blog} />
              )}
            </div>
            {paging?.hasMore && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
                <Button
                  variant="outlined"
                  size="large"
                  disabled={isLoadingMore}
                  onClick={() => loadPage({ sort, q: query, page: paging.page + 1 })}
                >
                  {isLoadingMore ? 'Đang tải…' : 'Xem thêm'}
                </Button>
              </div>
            )}
          </>
        )
      }

      {
        showRequestLoginDialog
        && <RequestSignInDialog open={true} setOpen={setShowRequestLoginDialog} action="viết blog" />
      }
    </div>
  )
}
