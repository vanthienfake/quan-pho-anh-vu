import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('game-data.js', encoding='utf-8') as f:
    content = f.read()

lines = content.split('\n')

# Line 134 (0-indexed: 133) ends with '}}'  - needs to end with '}}];'
# Line 135 (0-indexed: 134) is 'const SHOP_RECIPES=[' - needs to stay as is
# So we insert ']; ' between them by modifying line 133
if lines[133].strip().endswith("'}}"):
    lines[133] = lines[133] + '];'
    print("Fixed line 134 by appending ];"  )
elif lines[133].strip().endswith("'}}];"): 
    print("Already fixed!")
else:
    print("Unexpected ending:", repr(lines[133][-20:]))

fixed = '\n'.join(lines)
with open('game-data.js', 'w', encoding='utf-8') as f:
    f.write(fixed)

# Verify
with open('game-data.js', encoding='utf-8') as f:
    check = f.read()
linescheck = check.split('\n')
print("Line 134:", repr(linescheck[133][-30:]))
print("Line 135:", repr(linescheck[134][:40]))
