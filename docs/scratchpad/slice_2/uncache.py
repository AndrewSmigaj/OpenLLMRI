# Tells the kernel it may let go of the cached pages of this project's big data files (an
# unprivileged hint per file; no file is read or changed). For after a search that read them by mistake.
import os, sys
n = size = 0
for top in sys.argv[1:]:
    for d, _, files in os.walk(top):
        for f in files:
            p = os.path.join(d, f)
            try:
                st = os.stat(p)
                if st.st_size < 1 << 20 or not os.path.isfile(p) or os.path.islink(p):
                    continue
                fd = os.open(p, os.O_RDONLY)
                try:
                    os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_DONTNEED)
                finally:
                    os.close(fd)
                n += 1; size += st.st_size
            except OSError:
                pass
print(n, 'files,', round(size / 1e9, 1), 'GB')
