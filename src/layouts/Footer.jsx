export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-5">
      <p className="text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Whippybois Admin Dashboard. All rights reserved.
      </p>
    </footer>
  )
}
