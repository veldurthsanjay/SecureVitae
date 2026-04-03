import os

file_path = r'c:\Users\Selvaraj\Downloads\securevitae (1)\src\Shared\JobApplicationModal.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. handleSaveContact
old_contact = """   const handleSaveContact = async () => {
     if (isNameMissing) return;
     try { await updateProfile({ name, phone }); } catch(e) { console.error(e); }
     setExpandedReq(null);
   };"""

new_contact = """   const handleSaveContact = async () => {
     if (isNameMissing) return;
     try { 
       await updateProfile({ name, phone, languageProficiency }); 
     } catch(e) { console.error(e); }
     setExpandedReq(null);
   };"""

# 2. handleSaveWorkMode
old_workmode = """   const handleSaveWorkMode = (mode: string) => {
     setWorkModePreference(mode);
     setExpandedReq(null);
   };"""

new_workmode = """   const handleSaveWorkMode = async (mode: string) => {
     setWorkModePreference(mode);
     try { await updateProfile({ workModePreference: mode }); } catch(e) { console.error(e); }
     setExpandedReq(null);
   };"""

# 3. Salary Button
old_salary_btn = '<Button size="sm" onClick={() => setExpandedReq(null)} disabled={!expectedSalary || !noticePeriod || !currentCTC}>Save to Profile</Button>'
new_salary_btn = """<Button size="sm" onClick={async () => {
                                    try {
                                      await updateProfile({ 
                                        currentSalary: currentCTC, 
                                        expectedSalary, 
                                        noticePeriod 
                                      });
                                      setExpandedReq(null);
                                    } catch(e) { console.error(e); }
                                 }} disabled={!expectedSalary || !noticePeriod || !currentCTC}>Save to Profile</Button>"""

# Perform replacements
count = 0
if old_contact in content:
    content = content.replace(old_contact, new_contact)
    count += 1
    print("Updated handleSaveContact")
else:
    print("Wait: old_contact not found")

if old_workmode in content:
    content = content.replace(old_workmode, new_workmode)
    count += 1
    print("Updated handleSaveWorkMode")
else:
    print("Wait: old_workmode not found")

if old_salary_btn in content:
    content = content.replace(old_salary_btn, new_salary_btn)
    count += 1
    print("Updated Salary Button")
else:
    print("Wait: old_salary_btn not found")

if count > 0:
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Successfully updated {count} blocks.")
else:
    print("No updates made.")
