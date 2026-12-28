export const programs = {
  python: 'a, b = map(int, input().split())\nprint(a + b)',
  c: '#include <stdio.h>\nint main(void){int a,b; if(scanf("%d%d",&a,&b)!=2)return 1;printf("%d\\n",a+b);return 0;}',
  cpp: '#include <iostream>\nint main(){int a,b; std::cin>>a>>b; std::cout<<a+b<<"\\n";}',
  java: 'import java.util.Scanner;\npublic class Main {public static void main(String[] args){Scanner in=new Scanner(System.in);System.out.println(in.nextInt()+in.nextInt());}}',
};
