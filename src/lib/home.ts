import type { SiteSetting } from '../payload-types'

/** Home page copy: what /admin holds, else the owner's own description of their work. */
export const homeCopy = (site: Partial<SiteSetting>) => ({
  label: site.heroLabel || 'Python · Prompt engineering · Harness engineering',
  title: site.headline || 'Tự động hoá công việc bằng AI Agent',
  text:
    site.intro ||
    'Tôi là lập trình viên Python, kỹ sư prompt và kỹ sư harness, chuyên cung cấp giải pháp tự động hoá bằng AI Agent.',
  aboutTitle: site.aboutTitle || 'Tôi xây gì',
  aboutText:
    site.aboutText ||
    'Tôi viết phần mềm bằng Python, thiết kế prompt và xây harness: phần khung quanh mô hình AI gồm công cụ, ngữ cảnh và bước kiểm tra kết quả, để AI Agent làm được việc lặp lại một cách có kiểm soát.\n\nCác workflow trên trang này đi theo hướng đó, chạy bằng Claude hoặc Codex.',
})

/** What a workflow is made of, in the order it runs. */
export const workflowParts = [
  { title: 'Prompt', text: 'Nói rõ việc cần làm, đầu vào là gì và kết quả phải ra sao.' },
  { title: 'Công cụ và ngữ cảnh', text: 'Đưa cho AI Agent đúng công cụ và tài liệu mà việc đó cần.' },
  { title: 'Bước kiểm tra', text: 'Soát kết quả trước khi chuyển sang bước tiếp theo.' },
]
