import BlogsPage from '~/components/BlogsPage';
import { getAllPosts } from '~/lib/blogs';

export default function Blogs() {
  return <BlogsPage posts={getAllPosts()} />;
}
