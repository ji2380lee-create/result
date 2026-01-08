#테이블 생성
create database test;
use test;

##########################################################################
create table posts (
	id int primary key auto_increment,
    title varchar(100) not null,
    content text not null,
    created_at timestamp default current_timestamp,
    views int default 0
    );

insert into posts (title, content) values ('첫 번째 글', '안녕하세요!');

select * from posts;

insert into posts (title, content) values ('자기소개', '저는 개발을 배우고 있습니다.');
insert into posts (title, content) values ('좋아하는 음식', '김치찌개');
insert into posts (title, content) values ('취미', '음악듣기');


# id가 2번인 글을 보고 싶다.
select * from posts where id = 2;

# 데이터 수정하기 Update

Update posts set title = '수정된 제목' where id =1;

select * from posts;
#주의 할 점: where 조건을 뺴먹으면 모든 글이 바뀌어버린다.

#여러 칼럼 동시에 수정
Update posts set title = '새 제목', content = '새로운 내용' where id =3;

Update posts set views = views +1 where id = 1;

#조회수가 0보다 많은 글들을 조회하는 쿼리
select * from posts where views > 0;

#delete 문법
delete from posts where id = 2;

select * from posts;




# user table 생성
# id auto increment,
# name not null
# age
#created at
#phone
create table users (
	id int auto_increment primary key,
    name varchar(100) not null,
    age int,
    created_at datetime default current_timestamp,
    phone varchar(20)
    );
    
insert into users (name, age, phone) values ('김철수', 22, '010-1234-5678');

insert into users (name, age) values ('김영희', 20);

select * from users;

delete from users where name = '김철수';

#이름이 '김철수' 인 사람만 조회
select * from users;
#나이가 20세 이상인 사람만 조회
select * from users where age > 20;
#전화번호가 등록된 사용자만 조회
select * from users where phone is not null;
#최근에 가입한 순서대로 2명 조회
select * from users order by created_at asc limit 2;

# id가 1인 사용자의 전화번호를 '010-9999-8888'로 변경
Update users set phone = '010-9999-8888' where id =1;
#이름이 김영희인 사용자의 나이를 21로 수정
Update users set age = 21 where id =2;

#safe mode 해제 하는법
set SQL_SAFE_UPDATES = 0;
#safe mode on
set SQL_SAFE_UPDATES = 1;
#수정 하려는 값이 primary key나 unique key가 아닌 경우에 safe모드가 작동합니다.

#id가 2인 사용자를 삭제
delete from users where id = 2;
#나이가 18 미만인 사용자를 모두 삭제
delete from users where age < 18;

select * from users;


#해제
set SQL_SAFE_UPDATES = 0;
#설정
set SQL_SAFE_UPDATES = 1;

select * from posts;

#검색 기능 : Like
#'일상이 포함된 모든 글'
select * from posts where title like '%일상%';
#'제목'으로 끝나는 모든 글
select * from posts where title like '%제목';
#'오'로 시작하는 모든 글
select * from posts where title like '오%';

select * from posts;

#posts 테이블에서 '내용'으로 끝나는 글
select * from posts where content like '%내용';
#posts 테이블에서 '게시판으로 시작하는 글 검색
select * from posts where content like '게시판%';

#order by

select * from posts order by id desc;
#asc 오름차순 (작은 것부터)
#desc 내림차순 (큰 것부터)
#최신글을 보려면 ID가 큰 것부터 보면 되니까, desc

#Limit로 개수 제한하기
select * from posts limit 3;

#게시판에서 최신 글 3개 보여주기:
select * from posts order by id desc limit 3;

#내용에 'MySQL'이 포함되고, 조회수가 0인 글을 모두 조회하세요

select * from posts where content like '%MySQL%' and views =0;


#########################################################################################################

create database text2;
use text2;

#Users 테이블
create table users(
	user_id varchar(10) primary key,
    name varchar(50) not null,
    address varchar(50)
    );
    
create table users(
	user_no int primary key auto_increment,
    user_id varchar(10) primary key, # primary key 대신 unique not null 가능
    name varchar(50) not null,
    address varchar(50)
    );
    
    
#Orders
create table orders(
	order_id int primary key auto_increment,
    user_id varchar(10) not null,
    product_name varchar(50) not null,
    price int not null,
    foreign key (user_id) references users(user_id)
    on delete cascade
    );
# cascade는 user_id삭제 될쨰 같이 orders의 내용도 

insert into users(user_id, name, address)
	values ('JYP', '박진영', '서울'),
		   ('SM', '이수만', '대전'),
           ('YG', '양현석', '경기');
           
insert into orders(user_id, product_name, price) 
	values ('JYP', '지갑', '100'),
		   ('SM', '향수', '50'),
           ('JYP', '벨트', '30'),
           ('YG', '모자', '20');
select * from orders;

select o.order_id, o.user_id, o.product_name, o.price,
u.name as user_name, u.address
from orders o
inner join users u
on o.user_id = u.user_id;

#create table mem


create table members(
	id int primary key auto_increment,
    name varchar(50) not null,
    email varchar(100) not null unique
    );
    
create table books (
	id int primary key auto_increment,
    title varchar(100) not null,
    author varchar(50) not null,
    member_id int,
    foreign key (member_id) references members(id)
    );

insert into members (name, email) values
		('김민성', 'mins@email.com'),
		('이지영', 'jiyoung@email.com'),
        ('박현우', 'hyunwoo@email.com');

insert into books (title, author, member_id) values
		('헤리포터와 마법사의 돌', 'J.K.롤링', 1),
		('반지의 제왕', '들킨', 2),
        ('데미안', '헤르만 헤세', NULL),
		('1984', '조지 오웰', 1),
		('어린 왕자', '생텍쥐페리', NULL);
select * from members;
select * from books;

#Inner join은 교집합. 양쪽 테이블에 매칭되는 데이터가 있을 떄만 출력
# 대여 중인 모든 책과 대여자 이름 보기
select b.title, b.author, m.name as borrower
from books b
inner join members m on b.member_id = m.id;


# 김민성이 대여한 책만 보기
select b.title, b.author
from books b
inner join members m on b.member_id = m.id
where m.name = '김민성';

# 이지영의 이메일과 그녀가 빌린 책 제목 보기
select b.title, m.email
from books b
inner join members m on b.member_id = m.id
where m.name = '이지영';

select b.title, b.email, m.name as borrower
from books b
inner join members m on b.member_id = m.id;





#1
select b.author, m.name
from books b
inner join members m on b.member_id = m.id 
where b.author = '조지 오웰';

#2
select title, author
from books
where member_id is null;

#3
select title from books
where member_id <> 1 or member_id is null;

#4
select b.title, b.author 
from books b
inner join members m on b.member_id = m.id 
where m.email =  'minsu@email.com'  
and b.title like '%포터%';

select * from members;


##############################################################################################################

create database mydb;
use mydb;

drop database mydb;		#테이블 지우고 다시 생성? 일단 테이블 있는데 안돼면 한번 쓰기

describe comments;

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  views INT DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  content TEXT NOT NULL,
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (post_id) REFERENCES posts(id)
);


INSERT INTO users (name, email) VALUES ('김철수', 'kim@email.com');
INSERT INTO users (name, email) VALUES ('이영희', 'lee@email.com');
INSERT INTO users (name, email) VALUES ('박민준', 'park@email.com');


INSERT INTO posts (title, content, user_id) 
VALUES ('첫 번째 글', '안녕하세요!', 1);

INSERT INTO posts (title, content, user_id) 
VALUES ('자기소개', '저는 개발을 배우고 있습니다.', 1);

INSERT INTO posts (title, content, user_id) 
VALUES ('좋아하는 음식', '피자와 치킨을 좋아합니다!', 2);

INSERT INTO posts (title, content, user_id) 
VALUES ('오늘의 일상', '오늘은 MySQL을 배웠어요.', 1);

INSERT INTO posts (title, content, user_id) 
VALUES ('프로젝트 계획', '게시판 프로젝트를 완성하고 싶습니다.', 3);



-- 글 1번 (김철수의 "첫 번째 글")에 댓글 추가
INSERT INTO comments (content, user_id, post_id) 
VALUES ('좋은 글입니다!', 2, 1);
INSERT INTO comments (content, user_id, post_id) 
VALUES ('감사합니다.', 3, 1);
INSERT INTO comments (content, user_id, post_id) 
VALUES ('공감합니다.', 2, 1);

-- 글 2번 (김철수의 "자기소개")에 댓글 추가
INSERT INTO comments (content, user_id, post_id) 
VALUES ('화이팅!!', 3, 2);
INSERT INTO comments (content, user_id, post_id) 
VALUES ('저도 개발 배워요.', 2, 2);

-- 글 3번 (이영희의 "좋아하는 음식")에 댓글 추가
INSERT INTO comments (content, user_id, post_id) 
VALUES ('맞아요!', 1, 3);

-- 글 4번 (김철수의 "오늘의 일상")에 댓글 추가
INSERT INTO comments (content, user_id, post_id) 
VALUES ('MySQL 쉽지 않죠?', 3, 4);
INSERT INTO comments (content, user_id, post_id) 
VALUES ('저도 배우는 중입니다.', 2, 4);
INSERT INTO comments (content, user_id, post_id) 
VALUES ('이 강의 정말 좋아요!', 3, 4);
		
-- 글 5번 (박민준의 "프로젝트 계획")에 댓글 추가
INSERT INTO comments (content, user_id, post_id) 
VALUES ('완성할 수 있어요!', 1, 5);


SELECT * FROM comments;




-- 기본 count 문법
select count(*) from comments;
select count(*) as 댓글개수 from comments
where post_id =1;



# group by 합계함수를 쓸 때 사용한다
select count(*) as 댓글개수 from comments
group by post_id;


select * from posts;


select p.id, p.title, count(c.id) as 댓글개수
from posts p
left join comments c on p.id = c.post_id
group by p.id, p.title;


select p.id, p.title, count(c.id) as 댓글개수
from posts p
left join comments c on p.id = c.post_id
group by p.id, p.title
having count(c.id) >=2;


#“댓글이 가장 많은 게시글의 제목과 댓글 수”를 조회하시오.
#(힌트: LIMIT 1, ORDER BY 등 자유롭게 활용)
select p.title as 제목, count(c.id) as 댓글수
from posts p
left join comments c on p.id = c.post_id
group by p.id, p.title
order by 댓글수 desc
limit 1;

describe comments;


#########################################################################################################

drop database test3;

-- 검색기능
select p.id, p.title, p.content, u.name
from posts p
inner join users u on p.user_id = u.id
where p.title like '%프로젝트%';

-- 제목 또는 내용으로 검색
select p.id, p.title, p.content, u.name
from posts p join users u on p.user_id = u.id
where p.title like '%개발%' or p.content like '%개발%';

-- 대소문자 무시 검색
select p.id, p.title, p.content, u.name
from posts p
inner join users u on p.user_id = u.id
where lower(p.content) like lower('%MySQL%');

-- 검색 + 정렬 + 페이징
select p.id, p.title, p.content, u.name, p.created_at, count(p.id)
as 댓글개수 from posts p
inner join users u on p.user_id = u.id
where p.title like '%배우%' or p.content like '%배우%'
group by p.id, p.title, p.content, u.name, p.created_at
order by p.id desc
limit 10;


select * from posts;

describe posts;
# 댓글 단 사용자 목록을 보고 싶다
select user_id from comments;

#중복값을 없애고 싶다
select distinct user_id from comments;

#사용자의 이름과 함께 표시하고 싶다
select distinct u.id, u.name from comments c inner join users u on c.user_id = u.id;

# distinct의 마지막 활용
#특정 글에 댓글을 단 사용자의 수
select count(distinct user_id) as 구별된사용자
from comments
where post_id = 4;

#######################################################################################
insert into posts (title, content, users_id)
values ('댓글 수가 0인 글', '댓글이 없다', 3);

select * from comments;
describe posts;
select * from posts;

#퀴즈 1: 댓글 수가 0인 글만 보여주세요
#조건: posts와 comments 테이블 사용, LEFT JOIN 필수

select p.id, p.title from posts p
left join comments c on p.id = c.post_id
group by p.id, p.title
having count(c.id) =0;



#퀴즈 2: ‘프로젝트’라는 단어가 제목이나 내용에 포함된 글의 수는?
select count(*) from posts
where title like '%프로젝트%' or content like '%프로젝트%';



#퀴즈 3: 각 사용자가 작성한 글 수와 댓글 수를 동시에 보여주세요0
#테이블: users, posts, comments

select u.name, count(distinct p.id) as 글갯수, count(distinct c.id)
as 댓글개수 from users u
left join posts p on u.id = p.user_id
left join comments c on u.id = c.user_id
group by u.id, u.name;

#퀴즈 4: 댓글을 2개 이상 단 사용자 이름을 중복 없이 보여주세요
#힌트: DISTINCT, GROUP BY, HAVING

select distinct u.name
from users u
inner join comments c on u.id = c.user_id
group by u.id, u.name
having count(c.id) >= 2;



#퀴즈 5: 가장 오래된 글의 제목과 작성자 이름은?
#힌트: MIN(created_at), 서브쿼리 또는 JOIN 

select p.title, u.name
from posts p 
inner join users u on p.user_id = u.id
order by p.created_at asc
limit 1;












