# Importing Questions

Everything is on **Import & backup › Import** (on the rail at the left). Questions go into the course chosen at the top.

## ExamView banks (.bnk)

The app no longer imports ExamView `.bnk` files (since version 0.45). Bank files (`.json`) replace them: they hold the same
questions with sharper pictures, typed math, topics, units and courses. Open them on **Banks › Open bank files…**. If you
still have banks that came from ExamView, opening the bank file made from them replaces them (see below).

Standards like `A.REI.A.1, NY: A.N.1` (in older banks) are split: the Common Core code stays in **Standard**, and the old NY code goes to **Old NY standard**.

If a question has a **reference** in the form `MMYYQQ`, the app fills in:
- **Month**: `01`, `06` or `08` (January, June, August)
- **Year**: the last two digits (`24` → 2024)
- **Question #**: 1–50

For example, `062412` means June 2024, question 12, shown as "June 2024 #12".

## From a PDF

1. Choose the PDF and give it a **Source** name (for example *Big Ideas Geometry*).
2. The app finds the numbered questions and their answer choices. For each question, choose:
   - **Text**: the words and choices come in as text you can edit.
   - **Picture**: the question is cropped as an image, so it looks exactly like the PDF.
   - **Skip**: leave it out.
3. Drag on the page to clip a different area if a crop isn't right.
4. Optionally paste an answer key (like `1. 3  2. 1 …`) to fill in the answers.

## From Word (.docx)

Choose a Word file. Questions, choices, math, pictures, tables, **Part I/II/III** labels and credits like **[2]** come in. If the file is one of your exams, the header, title and quarter/unit numbers fill in the **2 Set up › Document** settings too.

## Paste questions

Paste plain text with a blank line between questions. Put a `*` before the correct choice:

```
1. Which point is the midpoint of AB?
A. (1, 2)
*B. (2, 3)
C. (3, 4)
D. (4, 5)

2. A square is a rectangle.
Answer: True

3. Prove that the diagonals of a parallelogram bisect each other.
```

## Bank files (.json)

**Banks** saves banks as files, one `.json` file per bank, with everything: math, pictures, answers, all the details and your own fields. Use them to keep your banks on a NAS, or to give a bank to another teacher.

- Bank files are named `<bank>_Bank.json`, for example `Algebra1_CC_2013-2024_Bank.json`. Opening one names the bank after the file
  (**Algebra1_CC_2013-2024**), so to rename a bank, rename its file before opening it.
- **Save all as files…**: tick the banks you want (or none, for all of them; **All** ticks every one), click the button (it
  then says **Save 3 as files…**), and choose the folder (for example your NAS folder). Chrome and Edge save straight into it, replacing older copies of the same banks. Other browsers put the files in Downloads.
- **Open bank files…**: choose one or more bank files. New questions are added; questions you already have from that file are updated to the file's version. Your own fields are matched by name, so another teacher's "DOK" goes into your "DOK".

A full backup is a different file (everything at once): open it with **Restore a backup…**.

## Your banks

**Banks** lists your banks, one line each with how many questions it has and its courses. The **Course** menu shows one course's banks.
With many banks, the first 10 show: type in **Find a bank** or click **Show all** to see the rest. Each bank's **⋯** menu
has **Also use in** (other courses, see [[Courses]]), **Make public** on the website (see [[Sharing with Colleagues]]),
**Duplicate** (a second bank, named like "Unit 3 (copy)", with copies of every question: change them without touching the
original), **Rename** and **Delete** (click twice; Undo brings it back).

**Opening a bank file of a bank you already have** updates it: a question with the same exam reference (like `062502geo`)
is replaced by the file's version, keeping your units, sections and your own fields, and no copy is made.
A bank file made to sort questions into courses (the Next Generation labels for Regents courses) has the final word instead:
it can take a question out of a course and clear a unit or section.

**A bank file that combines several banks** (like `Algebra1CC2013-2024`, made from five Algebra I banks) moves the questions
you already have into the combined bank: each one is found by its exam reference, or by its exact text when it has none, even
though its bank had another name. Nothing is copied. A question is only matched when exactly one of yours and one in the file
fit, so two different questions are never merged; anything left over stays in its old bank, where you can check it.

**A bank file replaces your ExamView banks.** A bank file can name the ExamView banks it was made from. When you open it, each
question of yours in one of those banks that is also in the file is removed, so you keep one copy: the file's. A question counts
as the same when it has the same exam reference and most of the same words (or, without a reference, nearly all the same words).
Saved documents that used the old copy now use the file's copy, in the same place, and your notes and own fields move over.
Older copies left in the file's own bank (from an earlier version of the file, or with an exam reference the file has since
corrected) are replaced the same way. A question in an old bank that the file doesn't have stays where it is, and the message
names it. Banks the file doesn't name
are never touched: the same question can be in two bank files on purpose. **Undo** in the message puts everything back.

## Keeping the original files

The app saves the questions it pulls out of a file, not the file itself. Keep your `.pdf` and `.docx` files somewhere safe, such as a NAS, and choose them from there when importing.
