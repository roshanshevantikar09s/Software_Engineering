#include<iostream>
using namespace std;

class Result
{
    char name[20];
    int m1, m2, m3, m4, m5;
    int total;
    float percentage;

public:

    void getData()
    {
        cout<<"Enter Student Name: ";
        cin>>name;

        cout<<"Enter 5 Subject Marks: ";
        cin>>m1>>m2>>m3>>m4>>m5;
    }

    void totalMarks()
    {
        total = m1 + m2 + m3 + m4 + m5;
        cout<<"Total = "<<total<<endl;
    }

    void percentageMarks()
    {
        percentage = total / 5.0;
        cout<<"Percentage = "<<percentage<<"%"<<endl;
    }

    void grade()
    {
        if(percentage >= 90)
            cout<<"Grade A";
        else if(percentage >= 75)
            cout<<"Grade B";
        else if(percentage >= 50)
            cout<<"Grade C";
        else
            cout<<"Fail";
    }
};

int main()
{
    Result r;

    r.getData();
    r.totalMarks();
    r.percentageMarks();
    r.grade();

    return 0;
} 
