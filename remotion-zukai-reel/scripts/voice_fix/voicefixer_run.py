import sys
from voicefixer import VoiceFixer
vf=VoiceFixer()
for a,b in zip(sys.argv[1::2],sys.argv[2::2]):
    vf.restore(input=a, output=b, cuda=False, mode=0)
    print("done",b)
